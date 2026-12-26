import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaArrowDown, FaEnvelope, FaFileDownload, FaGithub, FaGlobe, FaLinkedin } from "react-icons/fa";
import PortraitCutout from "../images/ezaan-cutout.png";
import { SMARTAPPLY_API_BASE } from "../services/smartApplyApi";
import "../styles/scene-input.css";

const CORE_SKILLS = [
  "PyTorch",
  "Computer Vision",
  "Local LLMs & RAG",
  "Speech ML",
  "FastAPI · Docker · AWS",
];

const CV_DOWNLOAD_URL = `${SMARTAPPLY_API_BASE}/users/me/resume/export-pdf`;

gsap.registerPlugin(ScrollTrigger);

function SceneInput() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const firstRef = useRef(null);
  const lastRef = useRef(null);
  const portraitRef = useRef(null);
  const aboutRef = useRef(null);
  const cueRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop & Tablet: pinned 3D pop-out forward-pass entrance
      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
        () => {
          // Subtle initial entrance on load
          gsap.from([firstRef.current, lastRef.current], {
            opacity: 0,
            y: 28,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.08,
          });
          gsap.from(portraitRef.current, {
            opacity: 0,
            y: 22,
            scale: 0.96,
            duration: 1,
            ease: "power3.out",
          });

          gsap.set(portraitRef.current, { z: 95 });

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "+=95%",
              pin: stageRef.current,
              scrub: 1.2,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          tl.to(
            firstRef.current,
            {
              xPercent: -14,
              z: 55,
              rotateY: 14,
              scale: 1.04,
              ease: "power2.out",
            },
            0
          )
            .to(
              lastRef.current,
              {
                xPercent: 14,
                z: 55,
                rotateY: -14,
                scale: 1.04,
                ease: "power2.out",
              },
              0
            )
            .to(
              portraitRef.current,
              {
                scale: 1.06,
                yPercent: -2,
                z: 115,
                ease: "power2.out",
              },
              0
            )
            .to(
              aboutRef.current,
              {
                opacity: 1,
                y: 0,
                ease: "power2.out",
              },
              0.22
            )
            .to(
              cueRef.current,
              {
                opacity: 0,
                y: -8,
                ease: "power1.out",
              },
              0
            );
        }
      );

      // Mobile (< 768px): lighter scrub distances, smooth GPU transforms
      mm.add(
        "(prefers-reduced-motion: no-preference) and (max-width: 767px)",
        () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "+=85%",
              pin: stageRef.current,
              scrub: 0.65,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          tl.to(
            firstRef.current,
            {
              xPercent: -12,
              rotateY: 10,
              scale: 1.04,
              transformPerspective: 900,
              ease: "power2.out",
            },
            0
          )
            .to(
              lastRef.current,
              {
                xPercent: 12,
                rotateY: -10,
                scale: 1.04,
                transformPerspective: 900,
                ease: "power2.out",
              },
              0
            )
            .to(
              portraitRef.current,
              {
                scale: 1.04,
                yPercent: -2,
                ease: "power2.out",
              },
              0
            )
            .to(
              aboutRef.current,
              {
                opacity: 1,
                y: 0,
                ease: "power2.out",
              },
              0.2
            )
            .to(
              cueRef.current,
              {
                opacity: 0,
                ease: "power1.out",
              },
              0
            );
        }
      );

      // Reduced motion: static accessible layout, no scroll-jacking
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(aboutRef.current, { opacity: 1, y: 0 });
        gsap.set(cueRef.current, { display: "none" });
      });

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="scene-input"
      aria-labelledby="hero-title"
    >
      <div ref={stageRef} className="scene-input__stage">
        <div className="scene-input__top-meta">
          <span className="scene-input__tag">
            <span className="scene-input__dot" aria-hidden="true" />
            00 · INPUT
          </span>
          <span className="scene-input__role">
            Machine Learning Engineer · IEEE Published Author
          </span>
        </div>

        <h1 id="hero-title" className="sr-only">
          Ezaan Amin — Machine Learning Engineer
        </h1>

        <div className="scene-input__canvas" aria-hidden="true">
          <div className="scene-input__word scene-input__word--left" ref={firstRef}>
            <span>EZAAN</span>
          </div>

          <div className="scene-input__portrait-wrap" ref={portraitRef}>
            <div className="scene-input__halo" />
            <img
              src={PortraitCutout}
              alt="Ezaan Amin, Machine Learning Engineer"
              className="scene-input__portrait"
              width="800"
              height="800"
              decoding="async"
            />
          </div>

          <div className="scene-input__word scene-input__word--right" ref={lastRef}>
            <span>AMIN</span>
          </div>
        </div>

        <div className="scene-input__about" ref={aboutRef}>
          <p className="scene-input__bio">
            Machine Learning Engineer and{" "}
            <a href="#publications" className="scene-input__link">
              IEEE published author
            </a>{" "}
            based in Lahore, Pakistan. I train, evaluate, and deploy PyTorch
            computer vision models, local LLM &amp; RAG systems, and low-latency
            speech pipelines.
          </p>

          <ul className="scene-input__skills" aria-label="Core ML skills">
            {CORE_SKILLS.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>

          <div className="scene-input__actions">
            <a href="#projects" className="btn btn--primary btn--sm">
              <FaArrowDown aria-hidden="true" /> View Projects
            </a>
            <a
              href={CV_DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--secondary btn--sm"
            >
              <FaFileDownload aria-hidden="true" /> Download CV
            </a>
            <div className="scene-input__quick-links" aria-label="Direct links">
              <a
                href="https://github.com/ezaanamin"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
              >
                <FaGithub aria-hidden="true" />
              </a>
              <a
                href="https://www.linkedin.com/in/ezaan-amin-dev/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <FaLinkedin aria-hidden="true" />
              </a>
              <a
                href="mailto:ezaan.amin@gmail.com"
                aria-label="Email"
                title="ezaan.amin@gmail.com"
              >
                <FaEnvelope aria-hidden="true" />
              </a>
            </div>
          </div>

          <p className="scene-input__availability">
            <FaGlobe aria-hidden="true" /> Open to international opportunities &amp; relocation
          </p>
        </div>

        <div className="scene-input__cue" ref={cueRef} aria-hidden="true">
          <span>Scroll to run forward pass</span>
          <span className="scene-input__cue-line" />
        </div>
      </div>
    </section>
  );
}

export default SceneInput;
