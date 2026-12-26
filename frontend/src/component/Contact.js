import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaEnvelope, FaWhatsapp, FaLinkedin, FaGithub, FaArrowRight, FaFileDownload } from "react-icons/fa";
import { SMARTAPPLY_API_BASE } from "../services/smartApplyApi";
import "../styles/scene-post.css";

gsap.registerPlugin(ScrollTrigger);

const CONTACT_METHODS = [
  {
    icon: FaFileDownload,
    label: "Resume / CV",
    value: "Download PDF (Live from SmartApply)",
    href: `${SMARTAPPLY_API_BASE}/users/me/resume/export-pdf`,
  },
  {
    icon: FaEnvelope,
    label: "Email",
    value: "ezaan.amin@gmail.com",
    href: "mailto:ezaan.amin@gmail.com",
  },
  {
    icon: FaLinkedin,
    label: "LinkedIn",
    value: "in/ezaan-amin-dev",
    href: "https://www.linkedin.com/in/ezaan-amin-dev/",
  },
  {
    icon: FaGithub,
    label: "GitHub",
    value: "@ezaanamin",
    href: "https://github.com/ezaanamin",
  },
  {
    icon: FaWhatsapp,
    label: "WhatsApp",
    value: "+92 341 4626529",
    href: "https://wa.me/923414626529",
  },
];

function Contact() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".contact-band", {
          opacity: 0,
          y: 24,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 82%" },
        });
        gsap.from(".contact-endpoint", {
          opacity: 0,
          x: 16,
          stagger: 0.08,
          duration: 0.45,
          ease: "power2.out",
          scrollTrigger: { trigger: ".contact-endpoints", start: "top 86%" },
        });
      });
      return () => mm.revert();
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="ml-scene"
      aria-labelledby="contact-title"
    >
      <div className="container">
        <div className="contact-band">
          <div>
            <span className="ml-scene__tag">
              <span className="ml-scene__dot" aria-hidden="true" />
              07 · FINAL OUTPUT
            </span>
            <h2 id="contact-title" className="contact-band__headline">
              Let&apos;s build production ML.
            </h2>
            <p className="contact-band__sub">
              Open to international Machine Learning Engineer roles (open to relocation), computer vision &amp; LLM systems work, and research collaborations.
            </p>
          </div>

          <ul className="contact-endpoints">
            {CONTACT_METHODS.map((item) => {
              const Icon = item.icon;
              const isMail = item.href.startsWith("mailto:");
              return (
                <li key={item.label} className="contact-endpoint">
                  <a
                    href={item.href}
                    target={isMail ? undefined : "_blank"}
                    rel={isMail ? undefined : "noopener noreferrer"}
                  >
                    <Icon className="contact-endpoint__icon" aria-hidden="true" />
                    <span className="contact-endpoint__key">{item.label}</span>
                    <span className="contact-endpoint__val">{item.value}</span>
                    <FaArrowRight className="contact-endpoint__arrow" size={12} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Contact;
