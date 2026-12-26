import React, { useEffect, useState } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';

const LINKS = [
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['publications', 'Publication'],
  ['contact', 'Contact']
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  // Bottom border appears once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scrollspy: highlight the section crossing the middle of the viewport.
  useEffect(() => {
    const sections = LINKS.map(([id]) => document.getElementById(id)).filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    const hero = document.getElementById('hero');
    const clearOnHero = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setActive('');
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    if (hero) clearOnHero.observe(hero);
    return () => {
      observer.disconnect();
      clearOnHero.disconnect();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container nav__inner">
        <a href="#hero" className="nav__brand" onClick={() => setOpen(false)}>
          Ezaan<span>Amin</span>
        </a>

        <nav id="primary-nav" className={`nav__menu${open ? ' is-open' : ''}`} aria-label="Primary">
          <ul className="nav__links">
            {LINKS.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={`nav__link${active === id ? ' is-active' : ''}`}
                  aria-current={active === id ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__social">
          <a
            href="#projects"
            className="nav__skip"
            onClick={() => setOpen(false)}
          >
            Skip to projects
          </a>
          <button
            type="button"
            className="icon-btn nav__toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="primary-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
