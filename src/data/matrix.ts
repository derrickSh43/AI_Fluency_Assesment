import type { FluencyArea, RoleProfile, WeightLabel } from "../types";

export const weightValues: Record<WeightLabel, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
  "Low-Medium": 1.5
};

export const areas: FluencyArea[] = [
  {
    id: "ai-fundamentals",
    name: "AI Fundamentals",
    category: "Foundations",
    measures: "Understanding how models behave.",
    questions: [
      "Do you understand hallucinations, context limits, model tradeoffs, and why AI output needs validation?",
      "Can you explain the difference between deterministic software and probabilistic model output?",
      "Can you tell the difference between model capability and product wrapper capability?"
    ],
    levels: {
      1: "Thinks AI is magic or search.",
      2: "Knows basic AI concepts.",
      3: "Understands common limits.",
      4: "Anticipates failure modes.",
      5: "Can explain model behavior and tradeoffs clearly."
    }
  },
  {
    id: "ai-assisted-execution",
    name: "AI-Assisted Execution",
    category: "Execution",
    measures: "Using AI to complete real work.",
    questions: [
      "What tasks do you use AI for?",
      "Can you show improved speed, quality, or output?",
      "Can you give examples of AI helping with documents, code, analysis, operations, or workflows?"
    ],
    levels: {
      1: "Rarely uses AI.",
      2: "Uses AI for simple help.",
      3: "Speeds up basic tasks.",
      4: "Builds real workflows faster.",
      5: "Multiplies output across complex work."
    }
  },
  {
    id: "problem-framing-specs",
    name: "Problem Framing & Specs",
    category: "Execution",
    measures: "Turning ideas into clear instructions.",
    questions: [
      "Can you define requirements, constraints, inputs, outputs, success criteria, and failure cases?",
      "Do you create specs before asking AI to build?",
      "Can another person or tool execute from your instructions?"
    ],
    levels: {
      1: "Gives vague prompts.",
      2: "Gives basic instructions.",
      3: "Defines tasks clearly.",
      4: "Uses structured specs and constraints.",
      5: "Creates reusable execution specs."
    }
  },
  {
    id: "delegation-boundaries",
    name: "Delegation Boundaries",
    category: "Judgment",
    measures: "Knowing what AI should and should not own.",
    questions: [
      "What do you delegate to AI?",
      "What do you keep under human control?",
      "Where do you draw the line between acceleration and accountability?"
    ],
    levels: {
      1: "Overtrusts AI or avoids it completely.",
      2: "Is unsure what to delegate.",
      3: "Delegates low-risk work.",
      4: "Separates AI work from human ownership.",
      5: "Designs clear human/AI responsibility models."
    }
  },
  {
    id: "validation-testing",
    name: "Validation & Testing",
    category: "Judgment",
    measures: "Checking AI-generated output.",
    questions: [
      "How do you review, test, compare, scan, or verify AI-generated work?",
      "What would make you reject an AI-generated answer or implementation?",
      "Do you use repeatable checks?"
    ],
    levels: {
      1: "Trusts output without checking.",
      2: "Performs light review.",
      3: "Tests obvious issues.",
      4: "Uses repeatable checks.",
      5: "Builds validation or eval systems."
    }
  },
  {
    id: "security-risk-judgment",
    name: "Security & Risk Judgment",
    category: "Risk & Governance",
    measures: "Avoiding unsafe AI use.",
    questions: [
      "How do you handle sensitive data, credentials, permissions, compliance, and production risk?",
      "Do you understand data leakage, prompt injection, and tool-abuse risks?",
      "Would you let AI touch production systems or secrets? Why or why not?"
    ],
    levels: {
      1: "Ignores risk.",
      2: "Is aware of sensitive data concerns.",
      3: "Avoids obvious exposure.",
      4: "Reviews access, secrets, permissions, and risk.",
      5: "Designs secure AI usage patterns."
    }
  },
  {
    id: "governance-accountability",
    name: "Governance & Accountability",
    category: "Risk & Governance",
    measures: "Keeping ownership clear.",
    questions: [
      "Can AI-assisted decisions be traced, approved, audited, explained, or rolled back?",
      "Who owns the final output?",
      "Why is \"the AI did it\" not an acceptable production excuse?"
    ],
    levels: {
      1: "No ownership model.",
      2: "Human reviews informally.",
      3: "Clear final owner.",
      4: "Tracks approvals and changes.",
      5: "Audit, rollback, and traceability are built in."
    }
  },
  {
    id: "tool-agent-fluency",
    name: "Tool & Agent Fluency",
    category: "Tools & Context",
    measures: "Using modern AI tools effectively.",
    questions: [
      "Do you understand agents, tool calling, memory, MCP, IDE copilots, skills, and automation workflows?",
      "Can you explain the difference between model reasoning and tool execution?",
      "Do you know when multi-agent workflows help versus when they add complexity?"
    ],
    levels: {
      1: "Chat only.",
      2: "Basic copilots.",
      3: "Uses agents or tools.",
      4: "Understands tool limits.",
      5: "Designs safe tool/agent workflows."
    }
  },
  {
    id: "context-management",
    name: "Context Management",
    category: "Tools & Context",
    measures: "Giving AI the right information.",
    questions: [
      "How do you choose what documents, history, data, examples, or constraints to provide?",
      "Do you know when long context becomes noisy?",
      "Can you separate useful memory from junk memory?"
    ],
    levels: {
      1: "Dumps random context.",
      2: "Gives some context.",
      3: "Provides relevant docs/examples.",
      4: "Structures context well.",
      5: "Builds reusable memory or retrieval patterns."
    }
  },
  {
    id: "workflow-integration",
    name: "Workflow Integration",
    category: "Execution",
    measures: "Fitting AI into real processes.",
    questions: [
      "Is AI used as a one-off helper, or integrated into repeatable workflows, teams, tools, or systems?",
      "Do AI outputs move into an actual work process?",
      "Can the workflow be repeated by another person?"
    ],
    levels: {
      1: "One-off use only.",
      2: "Personal helper.",
      3: "Repeatable personal workflow.",
      4: "Team or process integration.",
      5: "Organization-level workflow design."
    }
  },
  {
    id: "cost-operations",
    name: "Cost & Operations",
    category: "Operations",
    measures: "Managing AI as a resource.",
    questions: [
      "Do you consider tokens, latency, retries, usage limits, model choice, quality, and spend?",
      "Do you know when to use a small model versus a large model?",
      "How would you prevent uncontrolled AI spend?"
    ],
    levels: {
      1: "No cost awareness.",
      2: "Basic model choice awareness.",
      3: "Watches usage.",
      4: "Optimizes latency, cost, and quality.",
      5: "Designs quotas, budgets, and telemetry."
    }
  },
  {
    id: "evals-quality-control",
    name: "Evals & Quality Control",
    category: "Operations",
    measures: "Measuring AI performance over time.",
    questions: [
      "Can you define pass/fail criteria and detect regressions across prompts, models, tools, or context?",
      "Do you understand why \"it worked once\" is not enough?",
      "Can you compare AI output quality across versions?"
    ],
    levels: {
      1: "No quality tracking.",
      2: "Manual \"looks good\" review.",
      3: "Basic test cases.",
      4: "Repeatable pass/fail checks.",
      5: "Regression and eval harnesses."
    }
  },
  {
    id: "ai-product-platform-building",
    name: "AI Product / Platform Building",
    category: "Building",
    measures: "Creating AI-powered systems.",
    questions: [
      "Have you built tools, assistants, workflows, apps, or platforms that others can use?",
      "Does the system include auth, logging, storage, validation, and deployment?",
      "Has it been shipped, demoed, or used outside your own machine?"
    ],
    levels: {
      1: "None.",
      2: "Small experiments.",
      3: "Working prototype.",
      4: "Reusable app or tool.",
      5: "Production-grade AI platform or workflow."
    }
  },
  {
    id: "ml-model-training",
    name: "ML / Model Training",
    category: "Building",
    measures: "Building or tuning models.",
    questions: [
      "Have you trained, fine-tuned, evaluated, optimized, or deployed models?",
      "Do you understand datasets, labeling, embeddings, training loops, and evaluation?",
      "Have you worked with GPUs or distributed training?"
    ],
    levels: {
      1: "No knowledge.",
      2: "Conceptual basics.",
      3: "Uses models or embeddings.",
      4: "Fine-tunes or evaluates models.",
      5: "Deep ML engineering/training expertise."
    }
  },
  {
    id: "vendor-ecosystem-fluency",
    name: "Vendor Ecosystem Fluency",
    category: "Tools & Context",
    measures: "Knowing specific AI platforms.",
    questions: [
      "Are you fluent in specific tools like ChatGPT, Claude, Cursor, OpenAI APIs, Gemini, local models, or others?",
      "Can you move your workflow across vendors?",
      "Can you distinguish universal AI principles from vendor-specific features?"
    ],
    levels: {
      1: "One basic tool.",
      2: "Uses a few features.",
      3: "Productive in one ecosystem.",
      4: "Transfers across tools.",
      5: "Deep multi-vendor/platform fluency."
    }
  }
];

const byName = (entries: [string, WeightLabel][]) =>
  Object.fromEntries(entries.map(([name, label]) => [areas.find((area) => area.name === name)?.id ?? name, weightValues[label]]));

export const roleWeights: Record<Exclude<RoleProfile, "Custom">, Record<string, number>> = {
  "Business User": byName([
    ["AI Fundamentals", "High"],
    ["AI-Assisted Execution", "High"],
    ["Problem Framing & Specs", "High"],
    ["Delegation Boundaries", "Medium"],
    ["Validation & Testing", "Medium"],
    ["Security & Risk Judgment", "Medium"],
    ["Governance & Accountability", "Medium"],
    ["Tool & Agent Fluency", "Medium"],
    ["Context Management", "High"],
    ["Workflow Integration", "High"],
    ["Cost & Operations", "Medium"],
    ["Evals & Quality Control", "Medium"],
    ["AI Product / Platform Building", "Low"],
    ["ML / Model Training", "Low"],
    ["Vendor Ecosystem Fluency", "Medium"]
  ]),
  Engineer: byName([
    ["AI Fundamentals", "High"],
    ["AI-Assisted Execution", "High"],
    ["Problem Framing & Specs", "High"],
    ["Delegation Boundaries", "High"],
    ["Validation & Testing", "High"],
    ["Security & Risk Judgment", "High"],
    ["Governance & Accountability", "High"],
    ["Tool & Agent Fluency", "High"],
    ["Context Management", "High"],
    ["Workflow Integration", "High"],
    ["Cost & Operations", "Medium"],
    ["Evals & Quality Control", "Medium"],
    ["AI Product / Platform Building", "Medium"],
    ["ML / Model Training", "Low"],
    ["Vendor Ecosystem Fluency", "Medium"]
  ]),
  "AI Platform / Infrastructure": byName([
    ["AI Fundamentals", "High"],
    ["AI-Assisted Execution", "Medium"],
    ["Problem Framing & Specs", "High"],
    ["Delegation Boundaries", "High"],
    ["Validation & Testing", "High"],
    ["Security & Risk Judgment", "High"],
    ["Governance & Accountability", "High"],
    ["Tool & Agent Fluency", "High"],
    ["Context Management", "High"],
    ["Workflow Integration", "High"],
    ["Cost & Operations", "High"],
    ["Evals & Quality Control", "High"],
    ["AI Product / Platform Building", "High"],
    ["ML / Model Training", "Medium"],
    ["Vendor Ecosystem Fluency", "Medium"]
  ]),
  "ML Engineer": byName([
    ["AI Fundamentals", "High"],
    ["AI-Assisted Execution", "Medium"],
    ["Problem Framing & Specs", "Medium"],
    ["Delegation Boundaries", "Medium"],
    ["Validation & Testing", "High"],
    ["Security & Risk Judgment", "Medium"],
    ["Governance & Accountability", "Medium"],
    ["Tool & Agent Fluency", "Medium"],
    ["Context Management", "Medium"],
    ["Workflow Integration", "Medium"],
    ["Cost & Operations", "Medium"],
    ["Evals & Quality Control", "High"],
    ["AI Product / Platform Building", "Medium"],
    ["ML / Model Training", "High"],
    ["Vendor Ecosystem Fluency", "Low-Medium"]
  ])
};

export const defaultCustomWeights = Object.fromEntries(areas.map((area) => [area.id, 2]));

export const scaleDescriptions = [
  "1 = No real fluency / only basic awareness",
  "2 = Beginner / can use AI with guidance",
  "3 = Functional / uses AI productively but inconsistently",
  "4 = Advanced / uses AI reliably with judgment and validation",
  "5 = Expert / can design, govern, teach, or scale AI workflows"
];
