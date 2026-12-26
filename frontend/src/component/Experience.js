import React, { useLayoutEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaBriefcase, FaGraduationCap } from "react-icons/fa";
import { useSmartApplyData } from "../hooks/useSmartApplyData";
import { computeTotalExperience } from "../services/smartApplyApi";
import "../styles/scene-experience.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Generate N monotonic upward training-curve coordinates inside viewBox 0 0 1000 220
 * plus a smooth Catmull-Rom-style cubic Bézier SVG path passing through every checkpoint.
 */
function buildTrainingCurve(count) {
  const safeCount = Math.max(1, count);
  if (safeCount === 1) {
    const pt = { x: 500, y: 95 };
    return {
      coords: [pt],
      path: "M 60 185 C 240 165, 360 120, 500 95 C 640 70, 780 48, 940 34",
    };
  }

  const startX = 60;
  const endX = 940;
  const startY = 185;
  const endY = 30;

  const coords = [];
  for (let i = 0; i < safeCount; i++) {
    const t = i / (safeCount - 1);
    // Ease-out curve (steep early learning, smoother plateau toward senior roles)
    const eased = 1 - Math.pow(1 - t, 1.55);
    const x = Math.round(startX + (endX - startX) * t);
    const y = Math.round(startY - (startY - endY) * eased);
    coords.push({ x, y });
  }

  let path = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const dx = (p1.x - p0.x) * 0.45;
    const c1x = Math.round(p0.x + dx);
    const c1y = Math.round(p0.y - (p0.y - p1.y) * 0.18);
    const c2x = Math.round(p1.x - dx);
    const c2y = Math.round(p1.y + (p0.y - p1.y) * 0.18);
    path += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p1.x} ${p1.y}`;
  }

  return { coords, path };
}

function Experience() {
  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const dotRefs = useRef([]);
  const cardRefs = useRef([]);

  const { experiences: checkpoints, education } = useSmartApplyData();
  const checkpointCount = checkpoints.length;

  const { coords: checkpointCoords, path: curvePath } = useMemo(
    () => buildTrainingCurve(checkpointCount),
    [checkpointCount]
  );

  const totalExperienceLabel = useMemo(
    () => computeTotalExperience(checkpoints),
    [checkpoints]
  );

  const desktopCols = Math.min(Math.max(checkpointCount, 1), 4);

  useLayoutEffect(() => {
    dotRefs.current = dotRefs.current.slice(0, checkpointCount);
    cardRefs.current = cardRefs.current.slice(0, checkpointCount);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 860px)",
        () => {
          const path = pathRef.current;
          if (!path) return;
          const length = path.getTotalLength();

          const validDots = dotRefs.current.filter(Boolean);
          const validCards = cardRefs.current.filter(Boolean);

          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
          gsap.set(validDots, { scale: 0.4, opacity: 0.25, transformOrigin: "center" });
          gsap.set(validCards, { opacity: 0.25, y: 14 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 72%",
              end: "bottom 75%",
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          });

          tl.to(path, { strokeDashoffset: 0, ease: "none", duration: 1 }, 0);

          const step = checkpointCount > 1 ? 0.78 / (checkpointCount - 1) : 0;
          for (let idx = 0; idx < checkpointCount; idx++) {
            const at = idx * step;
            if (dotRefs.current[idx]) {
              tl.to(
                dotRefs.current[idx],
                { scale: 1, opacity: 1, duration: 0.18, ease: "power2.out" },
                at
              );
            }
            if (cardRefs.current[idx]) {
              tl.to(
                cardRefs.current[idx],
                { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" },
                at
              );
            }
          }
        }
      );

      mm.add(
        "(prefers-reduced-motion: no-preference) and (max-width: 859px)",
        () => {
          cardRefs.current.forEach((el) => {
            if (!el) return;
            gsap.fromTo(
              el,
              { opacity: 0, x: -18, y: 12 },
              {
                opacity: 1,
                x: 0,
                y: 0,
                duration: 0.5,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: el,
                  start: "top 88%",
                  once: true,
                },
              }
            );
          });
        }
      );

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, [checkpointCount, curvePath]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="exp-section"
      aria-labelledby="exp-title"
    >
      <div className="container">
        <div className="exp-head">
          <div>
            <span className="exp-tag">
              <span className="exp-dot" aria-hidden="true" />
              04 · TRAINING CURVE
            </span>
            <h2 id="exp-title" className="exp-title">
              Work Experience
            </h2>
          </div>

          <span className="exp-total">
            <FaBriefcase aria-hidden="true" /> {totalExperienceLabel} ML engineering experience
          </span>
        </div>

        {/* Desktop: Scroll-drawn Training Curve (dynamically sized to SmartApply experience count) */}
        <div className="exp-curve-wrap" aria-hidden="true">
          <svg viewBox="0 0 1000 220" className="exp-curve-svg" preserveAspectRatio="none">
            <line x1="40" y1="196" x2="960" y2="196" className="exp-axis" />
            <line x1="40" y1="20" x2="40" y2="196" className="exp-axis" />
            <line x1="40" y1="138" x2="960" y2="138" className="exp-grid" />
            <line x1="40" y1="80" x2="960" y2="80" className="exp-grid" />

            <path d={curvePath} className="exp-path-ghost" />
            <path ref={pathRef} d={curvePath} className="exp-path-active" />

            {checkpointCoords.map((pt, idx) => {
              const isCurrent = checkpoints[idx]?.isCurrent;
              return (
                <g
                  key={checkpoints[idx]?.id || idx}
                  ref={(el) => (dotRefs.current[idx] = el)}
                  className={isCurrent ? "exp-node exp-node--current" : "exp-node"}
                >
                  {isCurrent && (
                    <circle cx={pt.x} cy={pt.y} r="15" className="exp-node__pulse" />
                  )}
                  <circle cx={pt.x} cy={pt.y} r="7" className="exp-node__core" />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Checkpoints Grid (dynamic columns on desktop; clean vertical timeline on mobile) */}
        <ol
          className="exp-checkpoints"
          style={{ "--exp-cols": desktopCols }}
        >
          {checkpoints.map((cp, idx) => (
            <li
              key={cp.id || `${cp.company}-${cp.role}-${idx}`}
              ref={(el) => (cardRefs.current[idx] = el)}
              className={`exp-card${cp.isCurrent ? " exp-card--current" : ""}`}
            >
              <span className="exp-card__rail-dot" aria-hidden="true" />
              <div className="exp-card__meta">
                <span className="exp-card__period">{cp.period}</span>
                <div className="exp-card__badges">
                  {cp.employmentType && cp.employmentType.toLowerCase() !== "other" && (
                    <span className="exp-card__type">{cp.employmentType}</span>
                  )}
                  {cp.isCurrent && <span className="exp-card__now">Current</span>}
                </div>
              </div>
              <h3 className="exp-card__role">{cp.role}</h3>
              <p className="exp-card__company">
                {cp.company}
                {cp.location ? <span className="exp-card__loc"> · {cp.location}</span> : null}
              </p>
              {cp.highlights && cp.highlights.length > 0 && (
                <ul className="exp-card__lines">
                  {cp.highlights.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>

        {/* Compact Education row */}
        {education.map((edu) => (
          <div key={edu.id || edu.institution} className="exp-edu">
            <div className="exp-edu__left">
              <FaGraduationCap aria-hidden="true" className="exp-edu__icon" />
              <div>
                <strong>{edu.degree}</strong>
                <span>
                  {edu.institution}
                  {edu.location ? ` · ${edu.location}` : ""}
                </span>
              </div>
            </div>
            <span className="exp-card__period">{edu.period}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Experience;
