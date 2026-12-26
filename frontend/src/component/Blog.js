import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { blogPosts } from "./blogpost.js";
import { FaArrowRight } from "react-icons/fa";
import "../styles/scene-post.css";

gsap.registerPlugin(ScrollTrigger);

function Blog() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".article-row", {
          opacity: 0,
          x: -18,
          stagger: 0.08,
          duration: 0.55,
          ease: "power2.out",
          scrollTrigger: { trigger: ".articles-index", start: "top 80%" },
        });
      });
      return () => mm.revert();
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="blog"
      ref={sectionRef}
      className="ml-scene"
      aria-labelledby="blog-title"
    >
      <div className="container">
        <div className="ml-scene__head">
          <div>
            <span className="ml-scene__tag">
              <span className="ml-scene__dot" aria-hidden="true" />
              06 · EXPERIMENT LOGS
            </span>
            <h2 id="blog-title" className="ml-scene__title">
              Articles &amp; Deep Dives
            </h2>
          </div>
          <p className="ml-scene__sub">
            Engineering notes on debugging retail CV domain gaps, cutting voice streaming latency, and dissecting LLM reasoning.
          </p>
        </div>

        <ol className="articles-index">
          {blogPosts.map((post, idx) => (
            <li key={post.title} className="article-row">
              <a
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                className="article-row__link"
              >
                <span className="article-row__num">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="article-row__tag">{post.tag}</span>
                <div className="article-row__content">
                  <h3>{post.title}</h3>
                  <p>{post.description}</p>
                </div>
                <FaArrowRight className="article-row__arrow" size={13} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default Blog;
