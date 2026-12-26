import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { neuralState, setNeuralStage } from "../neuralState";
import { getActiveLayerState } from "./NeuralCanvas";
import "../styles/scene-hidden-layers.css";

gsap.registerPlugin(ScrollTrigger);

// 4 Hidden Layers — 1 skill area per layer, 4 labeled hero nodes per layer
const HIDDEN_LAYERS = [
  {
    id: "h1",
    index: "01",
    name: "Deep Learning & Computer Vision",
    skills: ["PyTorch", "YOLO11", "MobileNetV2", "OpenCV"],
  },
  {
    id: "h2",
    index: "02",
    name: "Generative AI, LLMs & Speech",
    skills: ["Transformers", "RAG Pipelines", "Ollama (Local)", "Whisper & Kokoro"],
  },
  {
    id: "h3",
    index: "03",
    name: "MLOps & Model Serving",
    skills: ["FastAPI", "Docker", "AWS (EC2, S3)", "Model Serving"],
  },
  {
    id: "h4",
    index: "04",
    name: "Core ML & Data Engineering",
    skills: ["Python", "scikit-learn", "NumPy & pandas", "Data Pipelines"],
  },
];

function SceneHiddenLayers() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const titleBarRef = useRef(null);
  const labelRefs = useRef([]);

  const [isSimpleMode, setIsSimpleMode] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setIsSimpleMode(mqMotion.matches || window.innerWidth < 768);
    update();
    mqMotion.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      mqMotion.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Register direct DOM label projector for the single rAF loop (ZERO React re-renders)
  useEffect(() => {
    if (isSimpleMode) {
      neuralState.onHiddenProject = null;
      return undefined;
    }

    neuralState.onHiddenProject = (layerIdx, opacity, projectFn, w, h, heroNodeIndices, allNodes) => {
      if (titleBarRef.current) {
        titleBarRef.current.style.opacity = String(opacity);
        titleBarRef.current.style.transform = `translate3d(0, ${(1 - opacity) * 8}px, 0)`;
      }

      if (!projectFn || opacity < 0.02 || !heroNodeIndices || !allNodes) {
        for (let k = 0; k < 4; k++) {
          const el = labelRefs.current[k];
          if (el) el.style.opacity = "0";
        }
        return;
      }

      const heroIds = heroNodeIndices[layerIdx] || [];
      // Safe inset margins so labels NEVER overlap top HUD or clip off left/right edges
      const padX = Math.min(200, Math.max(145, w * 0.15));
      const padTop = 205;
      const padBottom = 165;

      for (let k = 0; k < 4; k++) {
        const el = labelRefs.current[k];
        if (!el) continue;
        const node = allNodes[heroIds[k]];
        const pr = node ? projectFn(node.pos) : null;
        if (!pr) {
          el.style.opacity = "0";
          continue;
        }
        const cx = Math.min(w - padX, Math.max(padX, pr.sx));
        const cy = Math.min(h - padBottom, Math.max(padTop, pr.sy));
        el.style.opacity = String(opacity);
        el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -145%)`;
      }
    };

    return () => {
      neuralState.onHiddenProject = null;
    };
  }, [isSimpleMode]);

  // Desktop GSAP ScrollTrigger — comfortable hold per layer (+=165%), scrub: true
  useLayoutEffect(() => {
    if (isSimpleMode) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "+=165%",
        pin: stageRef.current,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onEnter: () => setNeuralStage("hidden"),
        onEnterBack: () => setNeuralStage("hidden"),
        onLeaveBack: () => {
          neuralState.hiddenProgress = 0;
          setNeuralStage("encoding");
        },
        onLeave: () => {
          neuralState.hiddenProgress = 1;
          setNeuralStage("projects");
        },
        onUpdate: (self) => {
          neuralState.hiddenProgress = self.progress;
          const next = getActiveLayerState(self.progress);
          setActiveLayerIdx((prev) => (prev === next.idx ? prev : next.idx));
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [isSimpleMode]);

  // Simpler, zero-jank version for phones (< 768px) and reduced-motion users
  if (isSimpleMode) {
    return (
      <section
        id="hidden-layers"
        ref={sectionRef}
        className="scene-hidden scene-hidden--static"
        aria-labelledby="hidden-title"
      >
        <div className="container">
          <span className="scene-hidden__tag">
            <span className="scene-hidden__dot" aria-hidden="true" />
            02 · HIDDEN LAYERS (SKILLS)
          </span>
          <h2 id="hidden-title" className="scene-hidden__static-title">
            Core ML Representations
          </h2>
          <div className="scene-hidden__static-grid">
            {HIDDEN_LAYERS.map((layer) => (
              <div key={layer.id} className="scene-hidden__static-card">
                <span className="scene-hidden__layer-num">LAYER {layer.index}</span>
                <h3>{layer.name}</h3>
                <ul>
                  {layer.skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const current = HIDDEN_LAYERS[activeLayerIdx];

  return (
    <section
      id="hidden-layers"
      ref={sectionRef}
      className="scene-hidden"
      aria-labelledby="hidden-title"
    >
      <div ref={stageRef} className="scene-hidden__stage">
        {/* Node-attached floating skill labels (positioned directly over the 4 lit neurons) */}
        <div className="scene-hidden__node-labels" aria-hidden="true">
          {current.skills.map((skill, idx) => (
            <span
              key={idx}
              ref={(el) => (labelRefs.current[idx] = el)}
              className="scene-hidden__node-label"
            >
              <span className="scene-hidden__node-pip" />
              {skill}
            </span>
          ))}
        </div>

        <div className="scene-hidden__hud">
          <div className="scene-hidden__topbar">
            <span className="scene-hidden__tag">
              <span className="scene-hidden__dot" aria-hidden="true" />
              02 · HIDDEN LAYER {current.index} / 04
            </span>
            <ol className="scene-hidden__steps" aria-label="Hidden layers progress">
              {HIDDEN_LAYERS.map((l, i) => (
                <li
                  key={l.id}
                  className={i === activeLayerIdx ? "is-active" : i < activeLayerIdx ? "is-done" : ""}
                >
                  <span>{l.index}</span>
                </li>
              ))}
            </ol>
          </div>

          <div ref={titleBarRef} className="scene-hidden__callout" style={{ opacity: 0 }}>
            <h2 id="hidden-title" className="scene-hidden__name">
              {current.name}
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SceneHiddenLayers;
