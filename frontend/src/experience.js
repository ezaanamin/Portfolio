export const experiences = [
  {
    role: "Machine Learning Engineer",
    company: "Biafotech Private Limited",
    location: "Lahore, Pakistan (On-site)",
    startDate: { year: 2026, month: 9 },
    endDate: { year: 2027, month: 9 },
    period: "Sep 2026 – Sep 2027",
    type: "Contract",
    description: [
      "Developed, fine-tuned, and evaluated machine learning and deep learning models using Python and PyTorch.",
      "Engineered automated data preprocessing pipelines, including data ingestion, transformation, outlier detection, and feature extraction.",
      "Conducted extensive model experimentation and hyperparameter tuning to optimize accuracy and inference efficiency."
    ],
    tech: ["Python", "PyTorch", "Computer Vision", "Data Pipelines", "Model Training", "Optimization"]
  },
  {
    company: "Knack International Accounting & Management Services",
    location: "Remote / Contract",
    startDate: { year: 2025, month: 1 },
    endDate: { year: 2026, month: 9 },
    period: "Jan 2025 – Sep 2026",
    roles: [
      {
        role: "Junior Machine Learning Engineer",
        type: "Contract",
        startDate: { year: 2025, month: 4 },
        endDate: { year: 2026, month: 9 },
        period: "Apr 2025 – Sep 2026",
        description: [
          "Took machine learning models from Jupyter experimental notebooks directly into robust production deployment.",
          "Trained and productionized PyTorch MobileNetV2 image moderation classifiers (84.82% accuracy) and integrated real-time LLM policy compliance checkers.",
          "Architected containerized microservices using FastAPI, Docker, and AWS, ensuring high availability, predictable inference latency, and secure processing."
        ],
        tech: ["PyTorch", "MobileNetV2", "FastAPI", "Docker", "AWS", "MLOps", "LLM Guardrails"]
      },
      {
        role: "Machine Learning Intern",
        type: "Internship",
        startDate: { year: 2025, month: 1 },
        endDate: { year: 2025, month: 4 },
        period: "Jan 2025 – Apr 2025",
        description: [
          "Prototyped image classification and policy moderation workflows in Python and PyTorch, preparing datasets and benchmarking baseline models.",
          "Collaborated with backend engineers on model evaluation and inference reliability, earning conversion to Junior Machine Learning Engineer."
        ],
        tech: ["Python", "PyTorch", "Jupyter", "Data Preprocessing", "Model Evaluation"]
      }
    ]
  },
  {
    role: "Research Assistant (Machine Learning & LLMs)",
    company: "University of Central Punjab (UCP)",
    location: "Lahore, Pakistan (Hybrid)",
    startDate: { year: 2024, month: 2 },
    endDate: { year: 2025, month: 2 },
    period: "Feb 2024 – Feb 2025",
    type: "Part-time / Academic Research",
    countTowardTotal: false,
    description: [
      "Conducted in-depth academic literature reviews and empirical investigations into Large Language Models (LLMs) and artificial general intelligence (AGI).",
      "Co-authored peer-reviewed research on LLM reasoning versus surface-level imitation, evaluating models on the Abstraction and Reasoning Corpus (ARC-AGI-2).",
      "Published research paper with IEEE Xplore: 'Is Reasoning in LLMs and AGI an Illusion or Reality?'"
    ],
    tech: ["LLM Research", "ARC-AGI-2", "Cognitive Reasoning", "Empirical Evaluation", "IEEE Publication"]
  }
];

export const education = [
  {
    institution: "University of Central Punjab (UCP)",
    degree: "Bachelor of Science in Computer Science (BSCS)",
    period: "2021 – 2025",
    location: "Lahore, Pakistan",
    highlights: "Focus on Machine Learning, Deep Learning, Data Structures & Algorithms, and Distributed Systems."
  }
];
