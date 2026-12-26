import {
  computeTotalExperience,
  getShortProjectName,
  normalizeEducation,
  normalizeExperiences,
  normalizeProjects,
  parseSmartApplyDate,
  resolveIllustrationKey,
  toNeuronCode,
} from "./smartApplyApi";

describe("smartApplyApi adapters", () => {
  test("parses SmartApply date formats accurately", () => {
    expect(parseSmartApplyDate("Sep 2026")).toEqual({ year: 2026, month: 9 });
    expect(parseSmartApplyDate("July 2025")).toEqual({ year: 2025, month: 7 });
    expect(parseSmartApplyDate("2025-04")).toEqual({ year: 2025, month: 4 });
    expect(parseSmartApplyDate("2025-04-15")).toEqual({ year: 2025, month: 4 });
    expect(parseSmartApplyDate("2025")).toEqual({ year: 2025, month: 1 });
    expect(parseSmartApplyDate("Present")).toBeNull();
    expect(parseSmartApplyDate(null)).toBeNull();
  });

  test("normalizes SmartApply experiences chronologically and computes total ML experience", () => {
    const sample = [
      {
        id: "exp-1",
        role: "Machine Learning Engineer",
        company: "Biafotech Private Limited",
        employment_type: "Contract",
        location: "Lahore, Pakistan",
        work_arrangement: "On-site",
        start_date: "Sep 2026",
        end_date: null,
        is_current: true,
        include_in_resume: true,
        responsibilities: [
          { responsibility_text: "Fine-tuned PyTorch models." },
          { responsibility_text: "Built automated data pipelines." },
        ],
        skills: [{ name: "Python" }, { name: "PyTorch" }],
      },
      {
        id: "exp-2",
        role: "Research Assistant (Machine Learning & LLMs)",
        company: "UCP",
        employment_type: "Part-time",
        location: "Lahore, Pakistan",
        work_arrangement: "Hybrid",
        start_date: "Feb 2024",
        end_date: "Feb 2025",
        is_current: false,
        include_in_resume: true,
        bullets: ["Published IEEE Xplore paper."],
      },
      {
        id: "exp-3",
        role: "Junior Machine Learning Engineer",
        company: "Knack International",
        employment_type: "Contract",
        location: "Remote",
        work_arrangement: "Remote",
        start_date: "Apr 2025",
        end_date: "Sep 2026",
        is_current: false,
        include_in_resume: true,
        bullets: ["Deployed MobileNetV2 on AWS."],
      },
    ];

    const now = new Date(2026, 11, 26); // Dec 2026
    const result = normalizeExperiences(sample, now);

    expect(result.map((e) => e.id)).toEqual(["exp-2", "exp-3", "exp-1"]);
    expect(result[2].period).toBe("Sep 2026 – Present");
    expect(result[2].isCurrent).toBe(true);
    expect(result[2].location).toBe("Lahore, Pakistan · On-site");
    expect(result[1].location).toBe("Remote");
    expect(result[0].countTowardTotal).toBe(false);

    // Apr 2025 -> Dec 2026 inclusive = 21 months = 1 yr 9 mos
    expect(computeTotalExperience(result, now)).toBe("1 yr 9 mos");
  });

  test("normalizes SmartApply projects with dynamic neuron codes, deduplicated links, and illustration fallback", () => {
    const sample = [
      {
        id: "p1",
        name: "Elyestra Voice: Local Low-Latency Voice Pipeline",
        description: "Local streaming voice pipeline.",
        category: "Personal",
        project_type: "web",
        start_date: "Mar 2026",
        end_date: "Jul 2026",
        status: "Completed",
        tech_stack: "Python, Ollama, FastAPI",
        skills: [{ name: "Python" }, { name: "Kokoro TTS" }],
        achievements: [{ achievement_text: "Switched to non-autoregressive Kokoro TTS." }],
        responsibilities: [{ responsibility_text: "Implemented sentence-level TTS queuing." }],
        display_order: 0,
      },
      {
        id: "p2",
        name: "FreshScan AI — Autonomous Retail Checkout",
        description: "YOLO11 retail checkout detector.",
        category: "Personal",
        project_type: "ml",
        year: "2026",
        repository_url: "https://github.com/ezaanamin/FreshScan-AI",
        github_url: "https://github.com/ezaanamin/FreshScan-AI",
        live_url: "https://freshscan.example.com",
        achievements: [
          {
            achievement_text: "Improved mAP@50 from 0.063 to 0.940.",
            measurable_result: "0.940 mAP@50",
          },
        ],
        display_order: 1,
      },
    ];

    const result = normalizeProjects(sample);

    expect(result).toHaveLength(2);
    expect(result[0].neuronCode).toBe("y₀");
    expect(result[0].shortName).toBe("Elyestra Voice");
    expect(result[0].illustrationKey).toBe("generic");
    expect(result[0].tech).toEqual(["Python", "Kokoro TTS", "Ollama", "FastAPI"]);
    expect(result[0].links).toEqual([]);

    expect(result[1].neuronCode).toBe("y₁");
    expect(result[1].shortName).toBe("FreshScan AI");
    expect(result[1].illustrationKey).toBe("freshscan");
    expect(result[1].badge).toBe("0.940 mAP@50");
    // Deduplicates identical repository_url and github_url
    expect(result[1].links).toHaveLength(2);
    expect(result[1].links[0].kind).toBe("github");
    expect(result[1].links[1].kind).toBe("demo");
  });

  test("prefers custom SmartApply portfolio_buttons from project_metadata.facet_metadata", () => {
    const result = normalizeProjects([
      {
        id: "p-custom",
        name: "FreshScan AI — Autonomous Retail Checkout",
        repository_url: "https://github.com/ezaanamin/FreshScan-AI",
        project_metadata: {
          facet_metadata: {
            portfolio_buttons: [
              "View Demo||https://demo.freshscan.ai||primary||demo",
              "Visit Website||https://freshscan.ai||secondary||website",
            ],
          },
        },
      },
    ]);

    expect(result[0].links).toEqual([
      {
        label: "View Demo",
        url: "https://demo.freshscan.ai",
        variant: "primary",
        kind: "demo",
      },
      {
        label: "Visit Website",
        url: "https://freshscan.ai",
        variant: "secondary",
        kind: "website",
      },
    ]);
  });

  test("handles multi-digit neuron codes, short names, illustration keys, and education", () => {
    expect(toNeuronCode(0)).toBe("y₀");
    expect(toNeuronCode(4)).toBe("y₄");
    expect(toNeuronCode(12)).toBe("y₁₂");
    expect(getShortProjectName("Aurestra v1.5 — Financial AI & RAG Assistant")).toBe("Aurestra v1.5");
    expect(resolveIllustrationKey("Elyestra — Autonomous Platform")).toBe("elyestra");
    expect(resolveIllustrationKey("Elyestra Voice: Local Pipeline")).toBe("generic");

    const edu = normalizeEducation([
      {
        id: "e1",
        school: "University of Central Punjab",
        degree: "BSCS",
        field: "computer science",
        location: "Lahore,Pakistan",
        start_date: "Nov 2021",
        end_date: "July 2025",
      },
    ]);
    expect(edu[0]).toEqual({
      id: "e1",
      institution: "University of Central Punjab",
      degree: "BSCS — Computer Science",
      location: "Lahore, Pakistan",
      period: "2021 – 2025",
    });
  });
});
