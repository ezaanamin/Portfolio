import React, { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { publications } from "../publications";
import { FaBook, FaCopy, FaCheck, FaExternalLinkAlt, FaChevronDown } from "react-icons/fa";
import Collapsible from "./Collapsible";
import "../styles/scene-post.css";

gsap.registerPlugin(ScrollTrigger);

function Publications() {
  const sectionRef = useRef(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showAbstract, setShowAbstract] = useState(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".pub-dossier", {
          opacity: 0,
          y: 28,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 78%" },
        });
        gsap.from(".arc-cell--out", {
          scale: 0.4,
          opacity: 0,
          transformOrigin: "center",
          stagger: 0.08,
          duration: 0.45,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: ".pub-arc", start: "top 82%" },
        });
        gsap.from(".pub-dossier__takeaways li", {
          opacity: 0,
          x: -16,
          stagger: 0.1,
          duration: 0.5,
          ease: "power2.out",
          scrollTrigger: { trigger: ".pub-dossier__takeaways", start: "top 86%" },
        });
      });
      return () => mm.revert();
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handleCopyBibtex = async (id, bibtex) => {
    try {
      await navigator.clipboard.writeText(bibtex);
    } catch (_e) {
      const ta = document.createElement("textarea");
      ta.value = bibtex;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <section
      id="publications"
      ref={sectionRef}
      className="ml-scene"
      aria-labelledby="pub-title"
    >
      <div className="container">
        <div className="ml-scene__head">
          <div>
            <span className="ml-scene__tag">
              <span className="ml-scene__dot" aria-hidden="true" />
              05 · BENCHMARK &amp; VALIDATION · IEEE 2025
            </span>
            <h2 id="pub-title" className="ml-scene__title">
              Publication
            </h2>
          </div>
          <p className="ml-scene__sub">
            Peer-reviewed empirical evaluation testing LLM reasoning versus statistical pattern imitation on ARC-AGI-2.
          </p>
        </div>

        {publications.map((pub) => (
          <article key={pub.id} className="pub-dossier">
            <div className="pub-arc">
              <span className="pub-arc__label">ARC-AGI-2 · ILLUSTRATION</span>
              <svg
                viewBox="0 0 240 96"
                className="pub-arc__svg"
                role="img"
                aria-label="Illustration of ARC-AGI-2 grid reasoning evaluation"
              >
                {/* Input 3x3 grid */}
                {[0, 1, 2].map((r) =>
                  [0, 1, 2].map((c) => (
                    <rect
                      key={`in-${r}-${c}`}
                      x={12 + c * 22}
                      y={12 + r * 22}
                      width="18"
                      height="18"
                      rx="2"
                      className={
                        (r === 0 && c === 1) || (r === 1 && c === 0) || (r === 1 && c === 1)
                          ? "arc-cell arc-cell--on"
                          : "arc-cell"
                      }
                    />
                  ))
                )}
                <text x="43" y="89" textAnchor="middle" className="arc-caption">
                  INPUT GRID
                </text>

                {/* Arrow */}
                <line x1="88" y1="43" x2="146" y2="43" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="3 3" />
                <text x="117" y="34" textAnchor="middle" className="arc-caption">
                  RULE?
                </text>

                {/* Output 3x3 grid */}
                {[0, 1, 2].map((r) =>
                  [0, 1, 2].map((c) => (
                    <rect
                      key={`out-${r}-${c}`}
                      x={160 + c * 22}
                      y={12 + r * 22}
                      width="18"
                      height="18"
                      rx="2"
                      className={
                        (r === 1 && c === 1) || (r === 1 && c === 2) || (r === 2 && c === 1)
                          ? "arc-cell arc-cell--out"
                          : "arc-cell"
                      }
                    />
                  ))
                )}
                <text x="191" y="89" textAnchor="middle" className="arc-caption">
                  INFERRED
                </text>
              </svg>

              <div className="pub-arc__meta">
                <strong>{pub.publisher} Xplore · {pub.year}</strong>
                <span>Doc ID: {pub.documentId}</span>
                <span>{pub.conference}</span>
              </div>
            </div>

            <div className="pub-dossier__body">
              <div className="pub-dossier__badges">
                <span className="badge badge--ieee">
                  <FaBook aria-hidden="true" /> IEEE Xplore
                </span>
                <span className="badge badge--ok">Peer-Reviewed Conference Paper</span>
              </div>

              <h3 className="pub-dossier__title">{pub.title}</h3>

              <p className="pub-dossier__authors">
                {pub.authors.map((author, index) => (
                  <span key={author.name}>
                    <a
                      href={author.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={author.isMe ? "is-me" : ""}
                    >
                      {author.name}
                    </a>
                    {author.isMe && " (Lead Author)"}
                    {index < pub.authors.length - 1 ? ", " : ""}
                  </span>
                ))}
              </p>

              <ul className="pub-dossier__takeaways">
                {pub.takeaways.map((takeaway, idx) => (
                  <li key={idx}>{takeaway}</li>
                ))}
              </ul>

              <div className="pub__abstract" style={{ marginTop: 4 }}>
                <div className="pub__abstract-head">
                  <span className="pub__abstract-label">Abstract</span>
                  <button
                    type="button"
                    className="link-btn"
                    aria-expanded={showAbstract}
                    aria-controls={`abstract-${pub.id}`}
                    onClick={() => setShowAbstract((v) => !v)}
                  >
                    {showAbstract ? "Collapse" : "Read Abstract"}
                    <FaChevronDown
                      className={`chevron${showAbstract ? " is-open" : ""}`}
                      size={11}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                <Collapsible open={showAbstract} id={`abstract-${pub.id}`}>
                  <p>{pub.abstract}</p>
                </Collapsible>
              </div>

              <div className="pub-dossier__actions">
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary btn--sm"
                >
                  View on IEEE Xplore <FaExternalLinkAlt size={11} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyBibtex(pub.id, pub.bibtex)}
                  className={`btn btn--secondary btn--sm${copiedId === pub.id ? " is-copied" : ""}`}
                  aria-live="polite"
                >
                  {copiedId === pub.id ? (
                    <>
                      <FaCheck aria-hidden="true" /> Copied BibTeX
                    </>
                  ) : (
                    <>
                      <FaCopy aria-hidden="true" /> Copy BibTeX
                    </>
                  )}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Publications;
