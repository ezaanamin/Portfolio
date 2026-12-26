import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  FaBookOpen,
  FaExternalLinkAlt,
  FaGithub,
  FaGlobe,
  FaLinkedin,
  FaPlay,
} from "react-icons/fa";
import { useSmartApplyData } from "../hooks/useSmartApplyData";
import ProjectIllustration from "./ProjectIllustrations";
import { neuralState, setNeuralStage } from "../neuralState";
import "../styles/scene-projects.css";

gsap.registerPlugin(ScrollTrigger);

function SceneProjects() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);

  const { projects } = useSmartApplyData();
  const count = projects.length;

  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 860 : false
  );
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (activeIdx >= count && count > 0) {
      setActiveIdx(0);
    }
  }, [activeIdx, count]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      setReducedMotion(mqMotion.matches);
      setIsMobile(window.innerWidth < 860);
    };
    onChange();
    mqMotion.addEventListener("change", onChange);
    window.addEventListener("resize", onChange);
    return () => {
      mqMotion.removeEventListener("change", onChange);
      window.removeEventListener("resize", onChange);
    };
  }, []);

  // Z-Axis Depth Push on Desktop + Scroll-Triggered Reveal & Active Tracking on Mobile
  useLayoutEffect(() => {
    cardRefs.current = cardRefs.current.slice(0, count);
    if (reducedMotion || count === 0) return undefined;

    if (isMobile) {
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 70%",
          end: "bottom 30%",
          onEnter: () => setNeuralStage("projects"),
          onEnterBack: () => setNeuralStage("projects"),
          onLeaveBack: () => setNeuralStage("hidden"),
          onLeave: () => setNeuralStage("post"),
        });

        cardRefs.current.forEach((el, idx) => {
          if (!el) return;
          gsap.fromTo(
            el,
            { opacity: 0, y: 28, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.55,
              ease: "power2.out",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            }
          );

          ScrollTrigger.create({
            trigger: el,
            start: "top 62%",
            end: "bottom 38%",
            onEnter: () => {
              setActiveIdx(idx);
              neuralState.projectsFloatIdx = count > 1 ? (idx / (count - 1)) * 3 : 0;
            },
            onEnterBack: () => {
              setActiveIdx(idx);
              neuralState.projectsFloatIdx = count > 1 ? (idx / (count - 1)) * 3 : 0;
            },
          });
        });
      }, sectionRef);

      return () => ctx.revert();
    }

    // Hold each project card flat & centered longer, with crisp transitions between cards
    const easeFocus = (t) => {
      if (count <= 1) return 0;
      const seg = Math.min(count - 2, Math.floor(t));
      const local = t - seg;
      const eased =
        local < 0.5
          ? 4 * local * local * local
          : 1 - Math.pow(-2 * local + 2, 3) / 2;
      return seg + (local * 0.2 + eased * 0.8);
    };

    const positionCards = (progress) => {
      const rawIdx = count > 1 ? progress * (count - 1) : 0;
      const floatIdx = count > 1 ? easeFocus(Math.min(rawIdx, count - 1.0001)) : 0;
      // Normalize across the 4 visual output neurons in NeuralCanvas (0..3)
      neuralState.projectsFloatIdx = count > 1 ? (floatIdx / (count - 1)) * 3 : 0;
      const nearest = Math.round(floatIdx);
      setActiveIdx((prev) => (prev === nearest ? prev : nearest));

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const offset = i - floatIdx;
        const abs = Math.abs(offset);

        let z = 0;
        let scale = 1;
        let y = 0;
        let opacity = 1;

        if (offset >= 0) {
          z = -offset * 360;
          scale = Math.max(0.64, 1 - offset * 0.22);
          y = -offset * 20;
          opacity = Math.max(0, 1 - offset * 0.78);
        } else {
          z = abs * 130;
          scale = 1 + Math.min(0.08, abs * 0.14);
          y = abs * 14;
          opacity = Math.max(0, 1 - abs * 2.6);
        }

        const isVisible = opacity > 0.01;
        const zIndex = offset < -0.35 ? 25 : 20 - Math.round(abs * 6);

        gsap.set(el, {
          x: 0,
          y,
          z,
          scale,
          opacity,
          zIndex,
          visibility: isVisible ? "visible" : "hidden",
          transformPerspective: 1200,
          force3D: true,
        });
      });
    };

    positionCards(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${Math.max(1, count - 1) * 60}%`,
        pin: stageRef.current,
        scrub: 0.5,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => setNeuralStage("projects"),
        onEnterBack: () => setNeuralStage("projects"),
        onLeaveBack: () => setNeuralStage("hidden"),
        onLeave: () => setNeuralStage("post"),
        onUpdate: (self) => positionCards(self.progress),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, isMobile, count]);

  const isStatic = reducedMotion || isMobile;
  const activeProject = projects[activeIdx] || projects[0];

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`scene-projects${isStatic ? " scene-projects--stack" : ""}`}
      aria-labelledby="projects-title"
    >
      <div ref={stageRef} className="scene-projects__stage">
        <div className="scene-projects__header">
          <div>
            <span className="scene-projects__tag">
              <span className="scene-projects__dot" aria-hidden="true" />
              03 · OUTPUT LAYER · {activeProject?.neuronCode || "y₀"} ACTIVE
            </span>
            <h2 id="projects-title" className="scene-projects__title">
              Projects
            </h2>
          </div>

          <ol className="scene-projects__neurons" aria-label="Output neurons">
            {projects.map((proj, idx) => (
              <li
                key={proj.id || proj.name}
                className={idx === activeIdx ? "is-active" : ""}
              >
                <span className="scene-projects__neuron-dot" aria-hidden="true" />
                <span className="scene-projects__neuron-code">{proj.neuronCode}</span>
                <span className="scene-projects__neuron-name">{proj.shortName}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="scene-projects__track">
          {projects.map((project, index) => {
            const isActive = reducedMotion ? false : activeIdx === index;

            return (
              <article
                key={project.id || project.name}
                ref={(el) => (cardRefs.current[index] = el)}
                data-index={index}
                className={`diag-card${isActive ? " is-active" : ""}`}
              >
                <div className="diag-card__top">
                  <span className="diag-card__domain">
                    <span className="diag-card__code">{project.neuronCode}</span>{" "}
                    {project.domain}
                  </span>
                  {project.badge && (
                    <span className="diag-card__result">
                      <strong>{project.badge}</strong>
                    </span>
                  )}
                </div>

                <h3 className="diag-card__title">{project.name}</h3>

                <ProjectIllustration
                  projectId={project.illustrationKey}
                  active={isActive}
                  title={project.shortName}
                />

                {project.description && (
                  <p className="diag-card__desc">{project.description}</p>
                )}

                {project.highlights && project.highlights.length > 0 && (
                  <ul className="diag-card__highlights">
                    {project.highlights.slice(0, 2).map((line, i) => (
                      <li
                        key={i}
                        className={
                          i === 0 && project.primaryAchievement === line
                            ? "diag-card__highlight--impact"
                            : ""
                        }
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="diag-card__footer">
                  <div className="diag-card__tech">
                    {(project.tech || []).slice(0, 6).map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>

                  {project.links && project.links.length > 0 && (
                    <div className="diag-card__actions">
                      {project.links.map((item, linkIdx) => {
                        const kind = item.kind || "external";
                        const isPrimary =
                          item.variant === "primary" ||
                          (!item.variant && kind === "github");
                        const renderIcon = () => {
                          if (kind === "github") return <FaGithub aria-hidden="true" />;
                          if (kind === "linkedin") return <FaLinkedin aria-hidden="true" />;
                          if (kind === "demo") return <FaPlay aria-hidden="true" />;
                          if (kind === "website") return <FaGlobe aria-hidden="true" />;
                          if (kind === "paper") return <FaBookOpen aria-hidden="true" />;
                          return <FaExternalLinkAlt aria-hidden="true" />;
                        };
                        return (
                          <a
                            key={`${item.url}-${linkIdx}`}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`btn ${isPrimary ? "btn--primary" : "btn--secondary"} btn--sm`}
                          >
                            {renderIcon()} {item.label}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SceneProjects;
