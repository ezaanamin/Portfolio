import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { skillCategories } from "../skills";
import "../styles/scene-skills-monitors.css";

gsap.registerPlugin(ScrollTrigger);

const SCREEN_FILES = [
  "01_vision_dl.py",
  "02_llms_speech.py",
  "03_mlops_serve.py",
  "04_core_data.py",
];

function splitSkill(label) {
  const match = label.match(/^(.*?)\s*\((.*)\)$/);
  return match ? { name: match[1], detail: match[2] } : { name: label, detail: "" };
}

function SkillsComponent() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const railRef = useRef(null);
  const monitorRefs = useRef([]);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 860 : false
  );
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      setReducedMotion(mq.matches);
      setIsMobile(window.innerWidth < 860);
    };
    onChange();
    mq.addEventListener("change", onChange);
    window.addEventListener("resize", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener("resize", onChange);
    };
  }, []);

  // Z-Axis Camera Push through PC Screens (push into each screen -> next emerges from depth, reversible)
  useLayoutEffect(() => {
    if (reducedMotion) return undefined;

    const count = skillCategories.length;

    const easeFocus = (t) => {
      const seg = Math.min(count - 2, Math.floor(t));
      const local = t - seg;
      const eased =
        local < 0.5
          ? 2 * local * local
          : 1 - Math.pow(-2 * local + 2, 2) / 2;
      return seg + (local * 0.45 + eased * 0.55);
    };

    const positionMonitors = (progress) => {
      const rawIdx = progress * (count - 1);
      const floatIdx = count > 1 ? easeFocus(Math.min(rawIdx, count - 1.0001)) : 0;
      const nearest = Math.round(floatIdx);
      setActiveIdx((prev) => (prev === nearest ? prev : nearest));

      monitorRefs.current.forEach((el, i) => {
        if (!el) return;
        const offset = i - floatIdx; // > 0 in distance ahead, 0 in focus, < 0 zooming into screen
        const abs = Math.abs(offset);

        if (isMobile) {
          // Mobile: less depth, zero blur for 60fps
          const scale =
            offset >= 0
              ? Math.max(0.84, 1 - offset * 0.14)
              : 1 + Math.min(0.18, abs * 0.2);
          const y = offset * -16;
          const opacity =
            offset >= 0
              ? Math.max(0, 1 - offset * 0.85)
              : Math.max(0, 1 - abs * 1.35);
          const zIndex = offset < -0.5 ? 5 : 20 - Math.round(abs * 6);

          gsap.set(el, {
            x: 0,
            y,
            z: 0,
            scale,
            rotateY: 0,
            opacity,
            filter: "none",
            zIndex,
            force3D: true,
          });
          return;
        }

        // Desktop: pure GPU-composited Z-axis push into each PC screen (no per-frame blur)
        let z = 0;
        let scale = 1;
        let y = 0;
        let opacity = 1;

        if (offset >= 0) {
          z = -offset * 420;
          scale = Math.max(0.56, 1 - offset * 0.25);
          y = -offset * 20;
          opacity = Math.max(0, 1 - offset * 0.68);
        } else {
          z = abs * 380;
          scale = 1 + abs * 0.44;
          y = abs * 18;
          opacity = Math.max(0, 1 - abs * 1.4);
        }

        const zIndex = offset < -0.45 ? 30 : 20 - Math.round(abs * 6);

        gsap.set(el, {
          x: 0,
          y,
          z,
          scale,
          rotateY: 0,
          opacity,
          zIndex,
          transformPerspective: 1200,
          force3D: true,
        });
      });
    };

    positionMonitors(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: `+=${(count - 1) * (isMobile ? 75 : 85)}%`,
        pin: stageRef.current,
        scrub: isMobile ? 0.9 : 1.25,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => positionMonitors(self.progress),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, isMobile]);

  const isStack = reducedMotion;

  return (
    <section
      id="skills"
      ref={sectionRef}
      className={`skills-rig${isStack ? " skills-rig--stack" : ""}`}
      aria-labelledby="skills-title"
    >
      <div ref={stageRef} className="skills-rig__stage">
        <div className="skills-rig__head">
          <span className="skills-rig__tag">
            <span className="skills-rig__dot" aria-hidden="true" />
            06 · FULL MODEL WEIGHTS · SCREEN {String(activeIdx + 1).padStart(2, "0")} / 0
            {skillCategories.length}
          </span>
          <h2 id="skills-title" className="skills-rig__title">
            Complete Technical Stack
          </h2>
          {!isStack && (
            <ol className="skills-rig__dots" aria-label="Skill screens">
              {skillCategories.map((g, idx) => (
                <li key={g.category} className={idx === activeIdx ? "is-active" : ""}>
                  <span>0{idx + 1}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div ref={railRef} className="skills-rig__viewport">
          {skillCategories.map((group, idx) => {
            const isActive = isStack ? true : activeIdx === idx;
            return (
              <article
                key={group.category}
                ref={(el) => (monitorRefs.current[idx] = el)}
                className={`pc-monitor${isActive ? " is-active" : ""}`}
              >
                <div className="pc-monitor__frame">
                  <div className="pc-monitor__chrome">
                    <div className="pc-monitor__lights" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="pc-monitor__file">
                      ~/ml-engineer/{SCREEN_FILES[idx] || `layer_0${idx + 1}.py`}
                    </span>
                    <span className="pc-monitor__status">ACTIVE</span>
                  </div>

                  <div className="pc-monitor__screen">
                    <div className="pc-monitor__screen-head">
                      <span className="pc-monitor__layer">
                        SCREEN 0{idx + 1} · ML STACK
                      </span>
                      <h3>{group.category}</h3>
                      <p>{group.description}</p>
                    </div>

                    <div className="pc-monitor__grid">
                      {group.skills.map((skill) => {
                        const { name, detail } = splitSkill(skill);
                        return (
                          <div key={skill} className="pc-skill">
                            <span className="pc-skill__prompt" aria-hidden="true">
                              &gt;
                            </span>
                            <div className="pc-skill__text">
                              <strong>{name}</strong>
                              {detail && <span>{detail}</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pc-monitor__stand" aria-hidden="true">
                  <span className="pc-monitor__neck" />
                  <span className="pc-monitor__base" />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SkillsComponent;
