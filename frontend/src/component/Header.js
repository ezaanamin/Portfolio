import React from "react";
import { FaGithub, FaLinkedin, FaBookOpen, FaRocket } from "react-icons/fa";

function Header() {
  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__badge">
          <span className="hero__badge-dot" aria-hidden="true" />
          <span>Machine Learning Engineer</span>
        </div>

        <h1 id="hero-title" className="hero__title">Ezaan Amin</h1>

        <p className="hero__subtitle">
          Machine Learning, Deep Learning, Model Training &amp; Production Deployment
        </p>

        <p className="hero__tagline">
          I design, train, evaluate, and deploy machine learning models—from YOLO11 retail object detectors and PyTorch moderation classifiers to local LLM routing and CPU voice streaming pipelines.
        </p>

        <p className="hero__meta">
          <a href="#publications" className="hero__meta-link">IEEE Published Author</a>
          <span aria-hidden="true">·</span>
          <span>Machine Learning Engineer</span>
          <span aria-hidden="true">·</span>
          <span>Computer Vision, Voice AI &amp; LLM Systems</span>
        </p>

        <div className="hero__actions">
          <a href="#projects" className="btn btn--primary">
            <FaRocket aria-hidden="true" /> Explore ML Projects
          </a>
          <a href="#publications" className="btn btn--secondary">
            <FaBookOpen aria-hidden="true" /> View IEEE Paper
          </a>
          <a
            href="https://www.linkedin.com/in/ezaan-amin-dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--secondary"
          >
            <FaLinkedin aria-hidden="true" /> LinkedIn
          </a>
          <a
            href="https://github.com/ezaanamin"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--secondary"
          >
            <FaGithub aria-hidden="true" /> GitHub
          </a>
        </div>
      </div>
    </section>
  );
}

export default Header;
