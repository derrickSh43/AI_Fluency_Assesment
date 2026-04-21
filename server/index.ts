import cors from "cors";
import express from "express";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "storage");
const configPath = path.join(dataDir, "model-config.json");
const progressPath = path.join(dataDir, "assessment-progress.json");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const configSchema = z.object({
  provider: z.enum(["openai", "local", "manual"]),
  apiKey: z.string().max(240).optional(),
  baseUrl: z.string().max(180).optional(),
  model: z.string().max(120).optional()
});

type StoredConfig = z.infer<typeof configSchema> & { savedAt?: string };
const questionAnswerLimit = 1000;
const summaryPayloadLimit = 64000;

const answerSchema = z.string().max(questionAnswerLimit);
const scoreRequestSchema = z.object({
  area: z.object({
    id: z.string(),
    name: z.string(),
    category: z.string(),
    measures: z.string(),
    questions: z.array(z.string()),
    levels: z.record(z.string())
  }),
  answers: z.array(answerSchema).max(5)
});

async function ensureStorage() {
  await fs.mkdir(dataDir, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown) {
  await ensureStorage();
  await fs.writeFile(file, JSON.stringify(value, null, 2));
}

function redactConfig(config: z.infer<typeof configSchema> & { savedAt?: string }) {
  return {
    provider: config.provider,
    baseUrl: config.baseUrl,
    model: config.model,
    savedAt: config.savedAt,
    hasApiKey: Boolean(config.apiKey)
  };
}

async function getStoredConfig(): Promise<StoredConfig> {
  return readJson<StoredConfig>(configPath, { provider: "manual" });
}

function providerDefaults(provider: string) {
  if (provider === "openai") {
    return { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" };
  }
  if (provider === "local") {
    return { baseUrl: "http://localhost:11434/v1", model: "llama3.1" };
  }
  return { baseUrl: "", model: "" };
}

async function callChatCompletions(messages: Array<{ role: string; content: string }>, jsonOnly = true, overrideConfig?: StoredConfig) {
  const config = overrideConfig ?? (await getStoredConfig());
  if (config.provider === "manual") {
    throw new Error("Manual mode is enabled. Configure an OpenAI-compatible or local endpoint to use AI generation.");
  }
  const defaults = providerDefaults(config.provider);
  const baseUrl = (config.baseUrl || defaults.baseUrl).replace(/\/$/, "");
  const model = config.model || defaults.model;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (config.apiKey) headers.Authorization = `Bearer ${config.apiKey}`;

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.2,
      response_format: jsonOnly ? { type: "json_object" } : undefined
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Model request failed: ${response.status} ${detail.slice(0, 240)}`);
  }

  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("Model returned no content.");
  return JSON.parse(content);
}

app.get("/api/config", async (_request, response) => {
  response.json(redactConfig(await getStoredConfig()));
});

app.post("/api/config", async (request, response) => {
  const parsed = configSchema.parse(request.body);
  const previous = await getStoredConfig();
  const config = {
    ...parsed,
    apiKey: parsed.apiKey || previous.apiKey,
    savedAt: new Date().toISOString()
  };
  if (parsed.provider === "manual") config.apiKey = undefined;
  await writeJson(configPath, config);
  response.json(redactConfig(config));
});

app.post("/api/config/test", async (request, response) => {
  const parsed = configSchema.parse(request.body);
  if (parsed.provider === "manual") {
    response.json({ ok: true, message: "Manual mode requires no model connection." });
    return;
  }
  const previous = await getStoredConfig();
  const tempConfig: StoredConfig = { ...parsed, apiKey: parsed.apiKey || previous.apiKey };
  try {
    const result = await callChatCompletions([
      { role: "system", content: "Return JSON only." },
      { role: "user", content: "{\"ok\":true,\"message\":\"connection works\"}" }
    ], true, tempConfig);
    response.json({ ok: true, message: result.message ?? "Connection works." });
  } catch (error) {
    response.status(400).json({ ok: false, message: error instanceof Error ? error.message : "Connection failed." });
  }
});

app.get("/api/progress", async (_request, response) => {
  response.json(await readJson(progressPath, null));
});

app.post("/api/progress", async (request, response) => {
  await writeJson(progressPath, request.body);
  response.json({ ok: true });
});

app.post("/api/suggest-score", async (request, response) => {
  const { area, answers } = scoreRequestSchema.parse(request.body);
  const answeredQuestions = area.questions.map((question, index) => ({
    question,
    answer: answers[index]?.trim() ?? ""
  }));
  if (!answeredQuestions.some((item) => item.answer)) {
    response.status(400).json({ message: "Add an answer before requesting a suggested score." });
    return;
  }
  try {
    const result = await callChatCompletions([
      {
        role: "system",
        content:
          "You are a strict AI fluency assessor. Return JSON only with suggested_score, confidence, reasoning_summary, evidence, improvement_suggestion. Do not flatter. Score only evidence in the answer. Avoid assuming expertise not shown. Reward clear examples, validation, boundaries, and real usage. Do not over-reward buzzwords."
      },
      {
        role: "user",
        content: JSON.stringify({ area, answered_questions: answeredQuestions })
      }
    ]);
    response.json(result);
  } catch (error) {
    response.status(400).json({ message: error instanceof Error ? error.message : "Unable to suggest score." });
  }
});

app.post("/api/generate-summary", async (request, response) => {
  try {
    const payload = JSON.stringify(request.body);
    if (payload.length > summaryPayloadLimit) {
      response.status(413).json({ message: "Assessment payload is too large. Shorten responses before generating an AI summary." });
      return;
    }
    const result = await callChatCompletions([
      {
        role: "system",
        content:
          "Generate a professional AI fluency assessment. Return JSON only with overall_level, weighted_score, unweighted_score, strongest_areas, weakest_areas, summary, role_fit, next_steps. Keep ML/model training as one lane only and vendor fluency separate from general fluency. Do not collapse the person into a single generic AI-user label."
      },
      {
        role: "user",
        content: JSON.stringify(request.body)
      }
    ]);
    response.json(result);
  } catch (error) {
    response.status(400).json({ message: error instanceof Error ? error.message : "Unable to generate summary." });
  }
});

app.listen(8787, () => {
  console.log("AI Fluency API listening on http://localhost:8787");
});
