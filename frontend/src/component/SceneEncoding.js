import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { neuralState, setNeuralStage } from "../neuralState";
import "../styles/scene-encoding.css";

gsap.registerPlugin(ScrollTrigger);

function SceneEncoding() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const barFillRef = useRef(null);
  const pctTextRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [stagePhase, setStagePhase] = useState("SAMPLING INPUT PIXELS");

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches || window.innerWidth < 768);
    update();
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Direct ScrollTrigger (scrub: true — single rAF loop in NeuralCanvas handles easing, no double-easing)
  useLayoutEffect(() => {
    if (reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "+=75%",
        pin: stageRef.current,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => setNeuralStage("encoding"),
        onEnterBack: () => setNeuralStage("encoding"),
        onLeaveBack: () => {
          neuralState.encodingProgress = 0;
          setNeuralStage("hero");
        },
        onLeave: () => {
          neuralState.encodingProgress = 1;
          setNeuralStage("hidden");
        },
        onUpdate: (self) => {
          neuralState.encodingProgress = self.progress;
          if (barFillRef.current) {
            barFillRef.current.style.transform = `scaleX(${self.progress})`;
          }
          if (pctTextRef.current) {
            pctTextRef.current.textContent = `${String(Math.round(self.progress * 100)).padStart(3, "0")}%`;
          }
          const label =
            self.progress < 0.25
              ? "SAMPLING INPUT PIXELS"
              : self.progress < 0.78
              ? "STREAMING FEATURE PARTICLES"
              : "INPUT LAYER ACTIVATED";
          setStagePhase((prev) => (prev === label ? prev : label));
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <section
        id="encoding"
        ref={sectionRef}
        className="scene-encoding scene-encoding--static"
        aria-labelledby="encoding-title"
      >
        <div className="container scene-encoding__static-card">
          <span className="scene-encoding__tag">01 · ENCODING</span>
          <h2 id="encoding-title">Input Representation</h2>
          <p>
            Raw multimodal inputs—vision frames, text, and audio—are tokenized
            into dense feature vectors that feed the neural network layers below.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="encoding"
      ref={sectionRef}
      className="scene-encoding"
      aria-labelledby="encoding-title"
    >
      <div ref={stageRef} className="scene-encoding__stage">
        <div className="scene-encoding__hud">
          <div className="scene-encoding__head">
            <span className="scene-encoding__tag">
              <span className="scene-encoding__dot" aria-hidden="true" />
              01 · ENCODING
            </span>
            <h2 id="encoding-title" className="scene-encoding__title">
              Feature Encoding
            </h2>
            <p className="scene-encoding__sub">
              Portrait pixels decompose into particles and stream forward into the input layer.
            </p>
          </div>

          <div className="scene-encoding__telemetry" aria-live="polite">
            <span className="scene-encoding__phase">{stagePhase}</span>
            <div className="scene-encoding__bar" aria-hidden="true">
              <span
                ref={barFillRef}
                className="scene-encoding__bar-fill"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
            <span ref={pctTextRef} className="scene-encoding__pct">000%</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SceneEncoding;
