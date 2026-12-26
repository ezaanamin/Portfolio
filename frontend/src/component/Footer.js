import React from "react";
import { FaArrowUp } from "react-icons/fa";

const LINKS = [
  ["#projects", "Projects"],
  ["#experience", "Experience"],
  ["#publications", "Publication"],
  ["#blog", "Articles"],
  ["#contact", "Contact"]
];

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__copy">
          © {new Date().getFullYear()} Ezaan Amin • Machine Learning & AI Systems Engineer
        </p>
        <ul className="footer__links">
          {LINKS.map(([href, label]) => (
            <li key={href}>
              <a href={href}>{label}</a>
            </li>
          ))}
        </ul>
        <a href="#hero" className="btn btn--secondary btn--sm" aria-label="Back to top">
          <FaArrowUp aria-hidden="true" /> Back to top
        </a>
      </div>
    </footer>
  );
}

export default Footer;
