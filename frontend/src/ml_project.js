// Each project is structured as an ML case study (problem, dataset, approach, metrics).
// Verified numbers are kept as-is; unmeasured values use explicit [ADD ...] placeholders.
export const ML_Project = [
  {
    name: "Elyestra — Local Personal Intelligence & Voice System",
    domain: "Local LLMs • Intent Routing • Speech ML",
    tagline: "Self-hosted LLM, fine-tuned intent router, and CPU streaming voice pipeline",
    description:
      "Self-hosted personal intelligence system running local LLMs via Ollama, personal RAG retrieval, a fine-tuned 4-class intent router, and a low-latency local speech pipeline (Whisper STT + Kokoro v1.0 TTS) served through containerized FastAPI microservices.",
    caseStudy: [
      {
        label: "Problem",
        value: "Running every user query through a local LLM adds high latency and compute overhead, while autoregressive TTS stalls voice responses on CPU."
      },
      {
        label: "Dataset",
        value: "43,072 labeled examples across 4 intent classes (finance, news, calendar, general)."
      },
      {
        label: "Model / Approach",
        value: "Fine-tuned a 4-class transformer intent router to bypass LLM calls where possible, paired with local Ollama reasoning, PostgreSQL RAG retrieval, Whisper STT, and non-autoregressive Kokoro v1.0 TTS streaming."
      }
    ],
    headline: { value: "82.9% Acc", label: "Intent Router (4-Class)", note: "Macro F1: 0.795" },
    metrics: [
      { label: "Training Scale", value: "43,072 Examples" },
      { label: "Voice Pipeline", value: "Whisper STT + Kokoro v1.0 TTS (CPU)" },
      { label: "Serving Stack", value: "FastAPI + Docker + PostgreSQL" }
    ],
    tech: ["PyTorch", "Hugging Face Transformers", "Ollama", "Whisper", "Kokoro v1.0", "RAG", "FastAPI", "PostgreSQL", "Docker"],
    linkedin: "https://lnkd.in/p/dTcpQ9yF",
    linkedinLabel: "Demo & Breakdown"
  },
  {
    name: "FreshScan AI — Autonomous Retail Checkout",
    domain: "Computer Vision • Object Detection",
    tagline: "Closing the synthetic-to-real domain gap in cluttered checkout detection with YOLO11",
    description:
      "Retail checkout product detector trained on the RPC dataset. Solved a severe domain shift where isolated-item training collapsed on cluttered real counters by building an automated synthetic occlusion scene generator.",
    caseStudy: [
      {
        label: "Problem",
        value: "Baseline YOLO11 scored 0.995 mAP@50 on clean isolated product photos but dropped to 0.063 mAP@50 on cluttered, occluded checkout counters."
      },
      {
        label: "Dataset",
        value: "RPC retail dataset evaluated on 4,000 unseen real-world checkout test scenes."
      },
      {
        label: "Model / Approach",
        value: "Trained YOLO11 Nano/Small detectors using an automated synthetic scene pipeline that composites occluded products onto real checkout counter backgrounds."
      }
    ],
    headline: { value: "0.063 → 0.940", label: "mAP@50 on Real Test Scenes", note: "+1392%" },
    metrics: [
      { label: "Architecture", value: "YOLO11 Nano / Small" },
      { label: "Test Split", value: "4,000 Unseen Real Scenes (RPC)" }
    ],
    tech: ["YOLO11", "PyTorch", "OpenCV", "Python", "Synthetic Data Pipeline", "Roboflow"],
    githubLinks: [
      { label: "Backend Repo", url: "https://github.com/ezaanamin/FreshScan-backend" },
      { label: "Web Repo", url: "https://github.com/ezaanamin/FreshScan-Web" }
    ],
    linkedin: "https://lnkd.in/p/dC2KAwRa",
    linkedinLabel: "Demo Video"
  },
  {
    name: "Sentinel — Multimodal Workplace Moderation",
    domain: "Computer Vision • LLM Guardrails",
    tagline: "Production NSFW image classification and real-time LLM policy compliance screening",
    description:
      "Dual-layer moderation pipeline built at Knack International for an enterprise chat platform, combining a PyTorch MobileNetV2 image classifier with an LLM text policy checker deployed on AWS.",
    caseStudy: [
      {
        label: "Problem",
        value: "Enterprise chat needed automated screening for both unsafe image uploads and policy-violating text messages with predictable inference latency."
      },
      {
        label: "Dataset",
        value: "5-class NSFW / workplace image moderation dataset."
      },
      {
        label: "Model / Approach",
        value: "Trained a PyTorch MobileNetV2 5-class CNN for image screening and integrated a real-time LLM policy compliance pipeline inside containerized FastAPI microservices on AWS."
      }
    ],
    headline: { value: "84.82%", label: "Image Classification Accuracy", note: "5-Class" },
    metrics: [
      { label: "Vision Model", value: "PyTorch MobileNetV2" },
      { label: "Text Moderation", value: "LLM Policy Guardrails" },
      { label: "Deployment", value: "FastAPI + Docker + AWS" }
    ],
    tech: ["PyTorch", "MobileNetV2", "LLM Guardrails", "FastAPI", "Docker", "AWS"],
    github: "https://github.com/ezaanamin/Sentinel",
    linkedin: "https://www.linkedin.com/in/ezaan-amin-dev/"
  },
  {
    name: "Aurestra v1.5 — Financial Document AI & RAG",
    domain: "Document AI • OCR • RAG",
    tagline: "OCR receipt extraction, structured LLM JSON parsing, and financial RAG summaries",
    description:
      "Document AI pipeline that extracts raw text from receipts via OCR, parses unstructured text into validated JSON schemas with an LLM, parses Pakistani banking SMS alerts, and generates RAG-backed spending summaries.",
    caseStudy: [
      {
        label: "Problem",
        value: "Paper receipts and inconsistent bank SMS formats (HBL, Easypaisa, JazzCash) require structured extraction before downstream analytics and QA."
      },
      {
        label: "Model / Approach",
        value: "Chained OCR text extraction with schema-constrained LLM prompting for JSON transaction parsing, rule-assisted SMS parsers, and PostgreSQL-backed RAG summarization."
      }
    ],
    headline: { value: "OCR + LLM", label: "Structured Document Extraction", note: "Production" },
    metrics: [
      { label: "Serving Stack", value: "FastAPI + PostgreSQL + Docker + AWS" }
    ],
    tech: ["OCR", "LLMs", "Prompt Engineering", "RAG", "FastAPI", "PostgreSQL", "Docker", "AWS"],
    github: "https://github.com/ezaanamin/Aurestra",
    linkedin: "https://lnkd.in/p/dXFHDvQ5",
    linkedinLabel: "Demo Video"
  }
];
