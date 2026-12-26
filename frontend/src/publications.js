export const publications = [
  {
    id: "ieee-reasoning-llms-agi",
    title: "Is Reasoning in LLMs and AGI an Illusion or Reality?",
    publisher: "IEEE",
    conference: "2025 Horizons of Information Technology and Engineering (HITE)",
    year: "2025",
    documentId: "11363969",
    url: "https://ieeexplore.ieee.org/document/11363969",
    authors: [
      { name: "Ezaan Amin", link: "https://ieeexplore.ieee.org/author/249011556578623", isMe: true },
      { name: "Muhammad Umair", link: "https://ieeexplore.ieee.org/author/382204031379987", isMe: false },
      { name: "Haris Masood", link: "https://ieeexplore.ieee.org/author/37592826100", isMe: false }
    ],
    abstract:
      "This paper investigates the nature of reasoning in Large Language Models (LLMs) and artificial general intelligence (AGI). Although modern LLMs exhibit exceptional benchmark performance in logical reasoning and natural language tasks, a critical analysis reveals a profound distinction between genuine abstract reasoning and surface-level imitation. We explore how factors like massive training data memorization, statistical pattern matching, and prompt engineering create the illusion of reasoning. Evaluating state-of-the-art models on the Abstraction and Reasoning Corpus (ARC-AGI-2) demonstrates that existing architectures fail on knowledge-minimal, novel abstract reasoning problems that humans solve intuitively. The study concludes that while next-token prediction drives emerging capabilities, true AGI requires integrating LLMs with alternative mathematical and neuro-symbolic reasoning paradigms.",
    takeaways: [
      "Dissected the boundary between genuine cognition vs. statistical token memorization in modern LLMs.",
      "Conducted critical empirical evaluations using the benchmark Abstraction and Reasoning Corpus (ARC-AGI-2).",
      "Proposed hybrid mathematical reasoning architectures to overcome autoregressive token prediction bottlenecks."
    ],
    bibtex: `@inproceedings{amin2025reasoning,
  author    = {Amin, Ezaan and Umair, Muhammad and Masood, Haris},
  title     = {Is Reasoning in LLMs and AGI an Illusion or Reality?},
  booktitle = {2025 Horizons of Information Technology and Engineering (HITE)},
  publisher = {IEEE},
  year      = {2025},
  doi       = {10.1109/HITE.2025.11363969},
  url       = {https://ieeexplore.ieee.org/document/11363969}
}`
  }
];
