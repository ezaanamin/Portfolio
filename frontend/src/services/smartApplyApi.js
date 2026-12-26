import { experiences as fallbackExperiences, education as fallbackEducation } from "../experience";
import { ML_Project as fallbackProjects } from "../ml_project";

export const SMARTAPPLY_API_BASE = (
  process.env.REACT_APP_SMARTAPPLY_API_URL || "https://jobs.elyestra.org"
).replace(/\/+$/, "");

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTH_LOOKUP = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

const SUBSCRIPT_DIGITS = ["₀", "₁", "₂", "₃", "₄", "₅", "₆", "₇", "₈", "₉"];

export function toNeuronCode(index) {
  const digits = String(Math.max(0, index))
    .split("")
    .map((d) => SUBSCRIPT_DIGITS[Number(d)] || d)
    .join("");
  return `y${digits}`;
}

export function getShortProjectName(name) {
  if (!name || typeof name !== "string") return "Project";
  const head = name.split(/\s*(?:—|–|:|\|)\s*/)[0].trim();
  if (!head) return name.trim().slice(0, 22);
  return head.length > 24 ? `${head.slice(0, 22).trim()}…` : head;
}

/**
 * Parse SmartApply date strings ("Sep 2026", "July 2025", "2025-04", "2025-04-01", "2025")
 * or legacy { year, month } objects into { year, month } (1-based month).
 */
export function parseSmartApplyDate(value) {
  if (!value) return null;
  if (typeof value === "object" && Number.isFinite(value.year)) {
    return {
      year: Number(value.year),
      month: Math.min(12, Math.max(1, Number(value.month) || 1)),
    };
  }
  const raw = String(value).trim();
  if (!raw || raw.toLowerCase() === "present") return null;

  // YYYY-MM or YYYY-MM-DD
  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (isoMatch) {
    return {
      year: Number(isoMatch[1]),
      month: Math.min(12, Math.max(1, Number(isoMatch[2]))),
    };
  }

  // "Sep 2026" or "July 2025"
  const monthYearMatch = raw.match(/^([A-Za-z]+)\.?\s+(\d{4})$/);
  if (monthYearMatch) {
    const m = MONTH_LOOKUP[monthYearMatch[1].toLowerCase()];
    if (m) return { year: Number(monthYearMatch[2]), month: m };
  }

  // "2025"
  const yearOnlyMatch = raw.match(/^(\d{4})$/);
  if (yearOnlyMatch) {
    return { year: Number(yearOnlyMatch[1]), month: 1 };
  }

  return null;
}

export function toMonthIndex(dateObj) {
  if (!dateObj || !Number.isFinite(dateObj.year)) return null;
  return dateObj.year * 12 + ((dateObj.month || 1) - 1);
}

export function formatMonthYear(dateObj) {
  if (!dateObj || !Number.isFinite(dateObj.year)) return "";
  const idx = Math.min(12, Math.max(1, dateObj.month || 1)) - 1;
  return `${MONTH_NAMES[idx]} ${dateObj.year}`;
}

function cleanTextList(items) {
  const seen = new Set();
  const out = [];
  for (const raw of items || []) {
    const s = typeof raw === "string" ? raw.trim() : "";
    if (!s) continue;
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
  }
  return out;
}

function extractSkillNames(skills, techStackStr) {
  const fromRel = Array.isArray(skills)
    ? skills.map((s) => (typeof s === "string" ? s : s?.name || ""))
    : [];
  const fromStack =
    typeof techStackStr === "string"
      ? techStackStr.split(",").map((t) => t.trim())
      : [];
  return cleanTextList([...fromRel, ...fromStack]);
}

function shouldCountExperienceTowardTotal(item) {
  if (item.countTowardTotal === false) return false;
  const empType = String(item.employment_type || item.type || "").toLowerCase();
  if (empType.includes("part-time") || empType.includes("volunteer") || empType.includes("academic")) {
    return false;
  }
  const role = String(item.role || item.title || "").toLowerCase();
  if (role.includes("research assistant")) {
    return false;
  }
  return true;
}

export function computeTotalExperience(normalizedExperiences, now = new Date()) {
  const nowIndex = now.getFullYear() * 12 + now.getMonth();
  const intervals = (normalizedExperiences || [])
    .filter((exp) => exp.startIndex !== null && exp.countTowardTotal !== false)
    .map((exp) => {
      const start = exp.startIndex;
      const end = exp.isCurrent
        ? nowIndex
        : exp.endIndex !== null
        ? Math.min(exp.endIndex, nowIndex)
        : nowIndex;
      return [start, end];
    })
    .filter(([s, e]) => e >= s)
    .sort((a, b) => a[0] - b[0]);

  const merged = [];
  for (const [s, e] of intervals) {
    if (!merged.length || s > merged[merged.length - 1][1] + 1) {
      merged.push([s, e]);
    } else {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);
    }
  }

  // Inclusive month count (matches SmartApply Desktop & Backend)
  const totalMonths = merged.reduce((sum, [s, e]) => sum + (e - s + 1), 0);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
  if (months) parts.push(`${months} ${months === 1 ? "mo" : "mos"}`);
  return parts.join(" ") || "Less than 1 mo";
}

/**
 * Normalize SmartApply `GET /users/me/experience` records into chronological checkpoints
 * (oldest -> newest) for the Experience Training Curve.
 */
export function normalizeExperiences(apiItems, now = new Date()) {
  if (!Array.isArray(apiItems)) return [];
  const nowIndex = now.getFullYear() * 12 + now.getMonth();

  const normalized = apiItems
    .filter((item) => item && (item.role || item.title) && item.include_in_resume !== false)
    .map((item, idx) => {
      const startObj = parseSmartApplyDate(item.start_date || item.startDate);
      const endObj = parseSmartApplyDate(item.end_date || item.endDate);
      const startIndex = toMonthIndex(startObj);
      const endIndex = toMonthIndex(endObj);

      const explicitCurrent = Boolean(item.is_current || item.is_present);
      const isCurrent =
        explicitCurrent ||
        (startIndex !== null && (endIndex === null || nowIndex < endIndex));

      let period = (item.dates || item.period || "").trim();
      if (startObj) {
        const startLabel = formatMonthYear(startObj);
        const endLabel = isCurrent ? "Present" : endObj ? formatMonthYear(endObj) : "Present";
        period = `${startLabel} – ${endLabel}`;
      }

      const achievementLines = Array.isArray(item.achievements)
        ? item.achievements.map((a) => (typeof a === "string" ? a : a?.achievement_text || ""))
        : [];
      const responsibilityLines = Array.isArray(item.responsibilities)
        ? item.responsibilities.map((r) => (typeof r === "string" ? r : r?.responsibility_text || ""))
        : [];
      const bulletLines = Array.isArray(item.bullets) ? item.bullets : [];
      const fallbackDesc = Array.isArray(item.description)
        ? item.description
        : item.description
        ? [item.description]
        : [];

      const highlights = cleanTextList([
        ...achievementLines,
        ...responsibilityLines,
        ...bulletLines,
        ...fallbackDesc,
      ]).slice(0, 2);

      const locationParts = [];
      if (item.location) locationParts.push(item.location.trim());
      if (
        item.work_arrangement &&
        item.work_arrangement !== "Unspecified" &&
        !String(item.location || "").toLowerCase().includes(item.work_arrangement.toLowerCase())
      ) {
        locationParts.push(item.work_arrangement.trim());
      }

      return {
        id: item.id || `exp-${idx}`,
        role: (item.role || item.title || "").trim(),
        company: (item.company || item.organization || "").trim(),
        employmentType: item.employment_type || item.type || "",
        location: locationParts.join(" · "),
        period,
        startIndex: startIndex ?? idx,
        endIndex,
        isCurrent,
        countTowardTotal: shouldCountExperienceTowardTotal(item),
        highlights,
        skills: extractSkillNames(item.skills, null),
        displayOrder: Number.isFinite(item.display_order) ? item.display_order : idx,
      };
    });

  // Sort chronologically (oldest -> newest) for the upward Training Curve
  return normalized.sort((a, b) => a.startIndex - b.startIndex);
}

export function resolveIllustrationKey(name = "") {
  const lower = String(name).toLowerCase();
  if (lower.includes("freshscan")) return "freshscan";
  if (lower.includes("sentinel")) return "sentinel";
  if (lower.includes("aurestra")) return "aurestra";
  // Match Elyestra core router, but let "Elyestra Voice" use the voice/generic illustration
  if (lower.includes("elyestra") && !lower.includes("voice")) return "elyestra";
  return "generic";
}

function formatProjectTypeLabel(projectType) {
  if (!projectType) return "";
  const lower = String(projectType).trim().toLowerCase();
  if (lower === "ml" || lower === "ai") return "Machine Learning";
  if (lower === "web") return "Systems / Web";
  if (lower === "mobile") return "Mobile";
  return projectType.trim();
}

export function parsePortfolioButtons(project) {
  const rawList =
    project?.project_metadata?.facet_metadata?.portfolio_buttons ||
    project?.portfolio_buttons;
  if (!Array.isArray(rawList) || rawList.length === 0) return [];

  const seenUrls = new Set();
  const parsed = [];

  for (const entry of rawList) {
    let label = "";
    let url = "";
    let variant = "secondary";
    let icon = "external";

    if (typeof entry === "string") {
      const parts = entry.split("||").map((p) => p.trim());
      label = parts[0] || "";
      url = parts[1] || "";
      variant = parts[2] === "primary" ? "primary" : "secondary";
      icon = parts[3] || "external";
    } else if (entry && typeof entry === "object") {
      label = String(entry.label || "").trim();
      url = String(entry.url || "").trim();
      variant = entry.variant === "primary" ? "primary" : "secondary";
      icon = String(entry.icon || "external").trim().toLowerCase();
    }

    if (!label || !url) continue;
    const key = `${label.toLowerCase()}|${url.toLowerCase()}`;
    if (seenUrls.has(key)) continue;
    seenUrls.add(key);

    parsed.push({ label, url, variant, kind: icon });
  }

  return parsed;
}

function buildProjectLinks(item) {
  const customButtons = parsePortfolioButtons(item);
  if (customButtons.length > 0) {
    return customButtons;
  }

  const links = [];
  const seenUrls = new Set();

  const pushLink = (url, label, kind, variant = "secondary") => {
    if (!url || typeof url !== "string") return;
    const cleaned = url.trim();
    if (!cleaned || seenUrls.has(cleaned.toLowerCase())) return;
    seenUrls.add(cleaned.toLowerCase());
    links.push({ label, url: cleaned, kind, variant });
  };

  if (Array.isArray(item.githubLinks)) {
    item.githubLinks.forEach((g) => pushLink(g?.url, g?.label || "GitHub", "github", "primary"));
  }
  pushLink(item.repository_url, "GitHub Repo", "github", "primary");
  pushLink(item.github_url, "GitHub Repo", "github", "primary");
  pushLink(item.github, "GitHub Repo", "github", "primary");

  pushLink(item.live_url, "View Demo", "demo", "secondary");
  pushLink(item.project_url, "Visit Website", "website", "secondary");
  pushLink(item.url, "View Project", "external", "secondary");
  pushLink(item.link, "View Project", "external", "secondary");

  if (item.linkedin) {
    pushLink(item.linkedin, item.linkedinLabel || "Deep Dive", "linkedin", "secondary");
  }

  return links;
}

/**
 * Normalize SmartApply `GET /users/me/projects` records into view models for SceneProjects.
 */
export function normalizeProjects(apiItems) {
  if (!Array.isArray(apiItems)) return [];

  const sorted = [...apiItems]
    .filter((item) => item && item.name)
    .sort((a, b) => {
      const orderA = Number.isFinite(a.display_order) ? a.display_order : 999;
      const orderB = Number.isFinite(b.display_order) ? b.display_order : 999;
      if (orderA !== orderB) return orderA - orderB;
      const dateA = toMonthIndex(parseSmartApplyDate(a.start_date || a.year)) || 0;
      const dateB = toMonthIndex(parseSmartApplyDate(b.start_date || b.year)) || 0;
      return dateB - dateA;
    });

  return sorted.map((item, idx) => {
    const startObj = parseSmartApplyDate(item.start_date);
    const endObj = parseSmartApplyDate(item.end_date);
    let period = "";
    if (startObj) {
      const s = formatMonthYear(startObj);
      if (item.is_ongoing) {
        period = `${s} – Present`;
      } else if (endObj) {
        const e = formatMonthYear(endObj);
        period = s === e ? s : `${s} – ${e}`;
      } else {
        period = s;
      }
    } else if (item.year) {
      period = String(item.year).trim();
    }

    const metaParts = [
      item.category,
      formatProjectTypeLabel(item.project_type),
      period,
    ].filter(Boolean);

    const achievements = Array.isArray(item.achievements)
      ? item.achievements
          .map((a) => ({
            text: typeof a === "string" ? a.trim() : (a?.achievement_text || "").trim(),
            result: typeof a === "object" ? (a?.measurable_result || "").trim() : "",
          }))
          .filter((a) => a.text)
      : [];

    const responsibilities = Array.isArray(item.responsibilities)
      ? item.responsibilities.map((r) => (typeof r === "string" ? r : r?.responsibility_text || ""))
      : [];
    const bullets = Array.isArray(item.bullets) ? item.bullets : [];

    const highlights = cleanTextList([
      ...achievements.map((a) => a.text),
      ...responsibilities,
      ...bullets,
    ]).slice(0, 3);

    const measurableResult = achievements.find((a) => a.result)?.result || "";
    const statusBadge =
      measurableResult ||
      (item.is_ongoing
        ? "Ongoing"
        : item.status && item.status !== "Completed"
        ? item.status
        : item.category || "");

    return {
      id: item.id || `proj-${idx}`,
      neuronCode: toNeuronCode(idx),
      shortName: getShortProjectName(item.name),
      name: item.name.trim(),
      domain: item.domain || metaParts.join(" · ") || "Engineering",
      badge: statusBadge,
      description: (item.description || "").trim(),
      highlights,
      primaryAchievement: achievements[0]?.text || "",
      tech: extractSkillNames(item.skills, item.tech_stack),
      links: buildProjectLinks(item),
      illustrationKey: resolveIllustrationKey(item.name),
    };
  });
}

/**
 * Normalize SmartApply `GET /users/me/education` records.
 */
export function normalizeEducation(apiItems) {
  if (!Array.isArray(apiItems)) return [];
  return apiItems
    .filter((item) => item && (item.school || item.institution))
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    .map((item, idx) => {
      const startObj = parseSmartApplyDate(item.start_date || (item.start_year ? String(item.start_year) : null));
      const endObj = parseSmartApplyDate(item.end_date || (item.end_year ? String(item.end_year) : null));

      let period = (item.period || "").trim();
      if (!period) {
        if (startObj && endObj) {
          period = `${startObj.year} – ${endObj.year}`;
        } else if (item.start_date || item.end_date) {
          period = [item.start_date, item.end_date].filter(Boolean).join(" – ");
        } else if (item.start_year || item.end_year) {
          period = [item.start_year, item.end_year].filter(Boolean).join(" – ");
        }
      }

      const rawDegree = (item.degree || "").trim();
      const rawField = (item.field || "").trim();
      let degreeLabel = rawDegree;
      if (rawDegree && rawField && !rawDegree.toLowerCase().includes(rawField.toLowerCase())) {
        const prettyField = rawField.replace(/\b\w/g, (ch) => ch.toUpperCase());
        degreeLabel = `${rawDegree} — ${prettyField}`;
      }

      const cleanLocation = String(item.location || "")
        .replace(/,(\S)/g, ", $1")
        .trim();

      return {
        id: item.id || `edu-${idx}`,
        institution: (item.school || item.institution || "").trim(),
        degree: degreeLabel || "Computer Science",
        location: cleanLocation,
        period,
      };
    });
}

/**
 * Convert bundled static files into the exact same normalized shape for offline / instant first paint.
 */
export function getFallbackPortfolioData(now = new Date()) {
  const flatStaticExps = [];
  fallbackExperiences.forEach((exp) => {
    if (Array.isArray(exp.roles) && exp.roles.length > 0) {
      exp.roles.forEach((sub) => {
        flatStaticExps.push({
          ...sub,
          company: exp.company,
          location: exp.location,
          countTowardTotal: exp.countTowardTotal,
        });
      });
    } else {
      flatStaticExps.push(exp);
    }
  });

  const mappedStaticProjects = fallbackProjects.map((p, idx) => ({
    id: `static-proj-${idx}`,
    name: p.name,
    domain: p.domain,
    description: p.description,
    category: "Personal",
    status: p.headline ? `${p.headline.value}${p.headline.note ? ` · ${p.headline.note}` : ""}` : "Completed",
    bullets: (p.caseStudy || []).map((c) => `${c.label}: ${c.value}`),
    skills: p.tech || [],
    github: p.github,
    githubLinks: p.githubLinks,
    linkedin: p.linkedin,
    linkedinLabel: p.linkedinLabel,
    display_order: idx,
  }));

  return {
    experiences: normalizeExperiences(flatStaticExps, now),
    projects: normalizeProjects(mappedStaticProjects),
    education: normalizeEducation(fallbackEducation),
    source: "fallback",
  };
}

async function fetchJsonWithTimeout(path, timeoutMs = 8000, signal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onParentAbort = () => controller.abort();
  if (signal) signal.addEventListener("abort", onParentAbort, { once: true });

  try {
    const res = await fetch(`${SMARTAPPLY_API_BASE}${path}`, {
      method: "GET",
      credentials: "omit",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`SmartApply API ${path} returned HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onParentAbort);
  }
}

export async function fetchSmartApplyPortfolio({ signal } = {}) {
  const [rawExp, rawProj, rawEdu] = await Promise.all([
    fetchJsonWithTimeout("/users/me/experience", 8000, signal),
    fetchJsonWithTimeout("/users/me/projects", 8000, signal),
    fetchJsonWithTimeout("/users/me/education", 8000, signal),
  ]);

  return {
    experiences: normalizeExperiences(rawExp),
    projects: normalizeProjects(rawProj),
    education: normalizeEducation(rawEdu),
    source: "api",
    fetchedAt: Date.now(),
  };
}
