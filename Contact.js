import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaEnvelope, FaWhatsapp, FaLinkedin, FaGithub, FaArrowRight } from "react-icons/fa";

gsap.registerPlugin(ScrollTrigger);

const CONTACT_METHODS = [
  {
    icon: FaEnvelope,
    label: "Email",
    value: "ezaan.amin@gmail.com",
    href: "mailto:ezaan.amin@gmail.com",
    action: "Email"
  },
  {
    icon: FaLinkedin,
    label: "LinkedIn",
    value: "in/ezaan-amin-dev",
    href: "https://www.linkedin.com/in/ezaan-amin-dev/",
    action: "Connect"
  },
  {
    icon: FaGithub,
    label: "GitHub",
    value: "@ezaanamin",
    href: "https://github.com/ezaanamin",
    action: "Code"
  },
  {
    icon: FaWhatsapp,
    label: "WhatsApp",
    value: "+92 341 4626529",
    href: "https://wa.me/923414626529",
    action: "Message"
  }
];

const Contact = () => {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".contact", {
          opacity: 0,
          y: 24,
          scale: 0.98,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
        });
        gsap.from(".contact-card", {
          opacity: 0,
          y: 16,
          duration: 0.5,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: { trigger: ".contact__grid", start: "top 84%" },
        });
      });
      return () => mm.revert();
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
  <section id="contact" ref={sectionRef} className="section" aria-labelledby="contact-title">
    <div className="container">
      <div className="contact">
        <div className="section__head">
          <div className="contact__status">
            <span className="status-dot" aria-hidden="true" />
            <span>Open to AI/ML Engineering roles & research collaborations</span>
          </div>
          <h2 id="contact-title">Get In Touch</h2>
          <p className="section__sub">
            Whether you want to discuss machine learning architectures, real-world deployment, or potential engineering opportunities, my inbox is always open.
          </p>
        </div>

        <div className="contact__grid">
          {CONTACT_METHODS.map((item) => {
            const Icon = item.icon;
            const isMail = item.href.startsWith("mailto:");
            return (
              <a
                key={item.label}
                className="contact-card"
                href={item.href}
                target={isMail ? undefined : "_blank"}
                rel={isMail ? undefined : "noopener noreferrer"}
              >
                <div
                  className="contact-card__icon"
                  style={{ color: "#22c55e", background: "rgba(34, 197, 94, 0.08)" }}
                >
                  <Icon aria-hidden="true" />
                </div>
                <div className="contact-card__info">
                  <span className="contact-card__label">{item.label}</span>
                  <span className="contact-card__value">{item.value}</span>
                </div>
                <span className="contact-card__cta" aria-hidden="true">
                  <span>{item.action}</span>
                  <FaArrowRight className="contact-card__arrow" />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  </section>
  );
};

export default Contact;
