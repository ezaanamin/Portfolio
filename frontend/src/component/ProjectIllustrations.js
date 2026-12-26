import React from "react";

/**
 * Pure SVG/CSS looping illustrations showing what each ML model does.
 * Explicitly labeled as "ILLUSTRATION" (not live demos).
 * Animations run only when `active` is true (and pause under prefers-reduced-motion).
 */
function ProjectIllustration({ projectId, active, title }) {
  const cls = `proj-illus${active ? " is-playing" : ""}`;

  if (projectId === "elyestra") {
    return (
      <div className={cls} aria-label="Illustration of Elyestra intent routing pipeline">
        <div className="proj-illus__bar">
          <span className="proj-illus__badge">ILLUSTRATION · INTENT ROUTER</span>
          <span className="proj-illus__sub">Not a live demo</span>
        </div>
        <svg viewBox="0 0 360 124" className="proj-illus__svg" role="img" aria-hidden="true">
          {/* Input box */}
          <rect x="10" y="38" width="96" height="46" rx="5" className="il-box" />
          <text x="58" y="56" textAnchor="middle" className="il-label">USER INPUT</text>
          <text x="58" y="72" textAnchor="middle" className="il-mono">&quot;Check budget&quot;</text>

          {/* Signal path 1 */}
          <line x1="106" y1="61" x2="146" y2="61" className="il-wire" />
          <circle r="3.5" cy="61" className="il-pulse il-pulse--ely1" />

          {/* Router node */}
          <rect x="146" y="32" width="84" height="58" rx="5" className="il-box il-box--accent" />
          <text x="188" y="54" textAnchor="middle" className="il-label il-label--accent">ROUTER</text>
          <text x="188" y="70" textAnchor="middle" className="il-mono">4-Class</text>
          <text x="188" y="82" textAnchor="middle" className="il-mono">Transformer</text>

          {/* 4 Output branches */}
          <path d="M230 46 C248 46, 250 22, 266 22" className="il-wire il-wire--active" />
          <path d="M230 56 C248 56, 250 48, 266 48" className="il-wire" />
          <path d="M230 66 C248 66, 250 74, 266 74" className="il-wire" />
          <path d="M230 76 C248 76, 250 100, 266 100" className="il-wire" />

          <rect x="266" y="11" width="82" height="22" rx="3" className="il-pred il-pred--hit" />
          <text x="307" y="25" textAnchor="middle" className="il-mono il-mono--hit">finance ✓</text>

          <rect x="266" y="37" width="82" height="22" rx="3" className="il-pred" />
          <text x="307" y="51" textAnchor="middle" className="il-mono">calendar</text>

          <rect x="266" y="63" width="82" height="22" rx="3" className="il-pred" />
          <text x="307" y="77" textAnchor="middle" className="il-mono">news</text>

          <rect x="266" y="89" width="82" height="22" rx="3" className="il-pred" />
          <text x="307" y="103" textAnchor="middle" className="il-mono">general</text>
        </svg>
      </div>
    );
  }

  if (projectId === "freshscan") {
    return (
      <div className={cls} aria-label="Illustration of FreshScan AI shelf object detection">
        <div className="proj-illus__bar">
          <span className="proj-illus__badge">ILLUSTRATION · YOLO11 DETECTION</span>
          <span className="proj-illus__sub">Not a live demo</span>
        </div>
        <svg viewBox="0 0 360 124" className="proj-illus__svg" role="img" aria-hidden="true">
          {/* Shelf lines */}
          <line x1="16" y1="106" x2="344" y2="106" className="il-shelf" />
          {/* Stylized retail items */}
          <rect x="34" y="42" width="44" height="62" rx="4" className="il-item" />
          <rect x="96" y="54" width="54" height="50" rx="6" className="il-item" />
          <circle cx="192" cy="76" r="28" className="il-item" />
          <rect x="236" y="34" width="38" height="70" rx="5" className="il-item" />
          <rect x="288" y="60" width="46" height="44" rx="4" className="il-item" />

          {/* Animated detection boxes */}
          <g className="il-bbox il-bbox--1">
            <rect x="30" y="38" width="52" height="68" rx="2" className="il-box-det" />
            <rect x="30" y="24" width="48" height="14" rx="2" className="il-tag-bg" />
            <text x="54" y="34" textAnchor="middle" className="il-tag-txt">SKU 0.94</text>
          </g>
          <g className="il-bbox il-bbox--2">
            <rect x="160" y="44" width="64" height="62" rx="2" className="il-box-det" />
            <rect x="160" y="30" width="50" height="14" rx="2" className="il-tag-bg" />
            <text x="185" y="40" textAnchor="middle" className="il-tag-txt">SKU 0.92</text>
          </g>
          <g className="il-bbox il-bbox--3">
            <rect x="232" y="30" width="46" height="76" rx="2" className="il-box-det" />
            <rect x="232" y="16" width="48" height="14" rx="2" className="il-tag-bg" />
            <text x="256" y="26" textAnchor="middle" className="il-tag-txt">SKU 0.96</text>
          </g>
        </svg>
      </div>
    );
  }

  if (projectId === "sentinel") {
    return (
      <div className={cls} aria-label="Illustration of Sentinel moderation scan, blur, and flag">
        <div className="proj-illus__bar">
          <span className="proj-illus__badge">ILLUSTRATION · MODERATION PIPELINE</span>
          <span className="proj-illus__sub">Not a live demo</span>
        </div>
        <svg viewBox="0 0 360 124" className="proj-illus__svg" role="img" aria-hidden="true">
          <defs>
            <filter id="sentinel-blur">
              <feGaussianBlur stdDeviation="4.5" />
            </filter>
          </defs>

          {/* Safe abstract shapes */}
          <rect x="22" y="24" width="84" height="76" rx="6" className="il-box" />
          <circle cx="64" cy="62" r="20" className="il-item" />
          <text x="64" y="114" textAnchor="middle" className="il-mono">PASS</text>

          {/* Target abstract shape: scanned, then blurred + flagged */}
          <rect x="138" y="24" width="84" height="76" rx="6" className="il-box il-box--accent" />
          <g className="il-sentinel-shape">
            <polygon points="180,38 206,84 154,84" className="il-item" />
          </g>
          <g className="il-sentinel-blurred" filter="url(#sentinel-blur)">
            <polygon points="180,38 206,84 154,84" className="il-item" />
          </g>
          {/* Scan sweep line */}
          <line x1="142" y1="26" x2="218" y2="26" className="il-scan-line" />
          {/* Flag badge */}
          <g className="il-flag-badge">
            <rect x="148" y="52" width="64" height="20" rx="3" className="il-tag-bg" />
            <text x="180" y="65" textAnchor="middle" className="il-tag-txt">FLAGGED</text>
          </g>
          <text x="180" y="114" textAnchor="middle" className="il-mono il-mono--hit">BLUR + FLAG</text>

          {/* Safe abstract shape 2 */}
          <rect x="254" y="24" width="84" height="76" rx="6" className="il-box" />
          <rect x="276" y="44" width="40" height="36" rx="4" className="il-item" />
          <text x="296" y="114" textAnchor="middle" className="il-mono">PASS</text>
        </svg>
      </div>
    );
  }

  if (projectId === "aurestra") {
    return (
      <div className={cls} aria-label="Illustration of Aurestra receipt OCR to JSON extraction">
        <div className="proj-illus__bar">
          <span className="proj-illus__badge">ILLUSTRATION · RECEIPT → JSON</span>
          <span className="proj-illus__sub">Not a live demo</span>
        </div>
        <svg viewBox="0 0 360 124" className="proj-illus__svg" role="img" aria-hidden="true">
          {/* Paper receipt */}
          <rect x="16" y="16" width="102" height="92" rx="4" className="il-box" />
          <text x="67" y="34" textAnchor="middle" className="il-label">RECEIPT OCR</text>
          <line x1="28" y1="48" x2="98" y2="48" className="il-receipt-line" />
          <line x1="28" y1="62" x2="86" y2="62" className="il-receipt-line" />
          <line x1="28" y1="76" x2="104" y2="76" className="il-receipt-line" />
          <line x1="28" y1="90" x2="74" y2="90" className="il-receipt-line" />
          <line x1="20" y1="22" x2="114" y2="22" className="il-ocr-bar" />

          {/* Arrow + pulse */}
          <line x1="118" y1="62" x2="164" y2="62" className="il-wire il-wire--active" />
          <circle r="3.5" cy="62" className="il-pulse il-pulse--ocr" />

          {/* Structured JSON card */}
          <rect x="166" y="16" width="178" height="92" rx="5" className="il-box il-box--accent" />
          <text x="178" y="36" className="il-mono il-json-line il-json-1">{"{"}</text>
          <text x="188" y="54" className="il-mono il-mono--hit il-json-line il-json-2">&quot;merchant&quot;: &quot;Grocery&quot;,</text>
          <text x="188" y="72" className="il-mono il-mono--hit il-json-line il-json-3">&quot;amount&quot;: 4250,</text>
          <text x="188" y="90" className="il-mono il-json-line il-json-4">&quot;category&quot;: &quot;Food&quot;</text>
          <text x="178" y="104" className="il-mono il-json-line il-json-4">{"}"}</text>
        </svg>
      </div>
    );
  }

  // Generic system/ML pipeline illustration for dynamically synced SmartApply projects
  const label = (title || "SYSTEM PIPELINE").toUpperCase().slice(0, 22);
  return (
    <div className={cls} aria-label={`Illustration of ${title || "project"} pipeline`}>
      <div className="proj-illus__bar">
        <span className="proj-illus__badge">ILLUSTRATION · {label}</span>
        <span className="proj-illus__sub">Synced from SmartApply</span>
      </div>
      <svg viewBox="0 0 360 124" className="proj-illus__svg" role="img" aria-hidden="true">
        <rect x="12" y="34" width="88" height="56" rx="5" className="il-box" />
        <text x="56" y="56" textAnchor="middle" className="il-label">INPUT</text>
        <text x="56" y="74" textAnchor="middle" className="il-mono">Stream / Data</text>

        <line x1="100" y1="62" x2="138" y2="62" className="il-wire il-wire--active" />
        <circle r="3.5" cy="62" className="il-pulse il-pulse--ely1" />

        <rect x="138" y="26" width="92" height="72" rx="5" className="il-box il-box--accent" />
        <text x="184" y="52" textAnchor="middle" className="il-label il-label--accent">ENGINE</text>
        <text x="184" y="69" textAnchor="middle" className="il-mono">Model / API</text>
        <text x="184" y="83" textAnchor="middle" className="il-mono">Pipeline</text>

        <line x1="230" y1="62" x2="264" y2="62" className="il-wire il-wire--active" />

        <rect x="264" y="34" width="84" height="56" rx="5" className="il-pred il-pred--hit" />
        <text x="306" y="56" textAnchor="middle" className="il-label il-label--accent">OUTPUT</text>
        <text x="306" y="74" textAnchor="middle" className="il-mono il-mono--hit">Ready ✓</text>
      </svg>
    </div>
  );
}

export default ProjectIllustration;
