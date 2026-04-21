import React from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight, BarChart3, CheckCircle2, Download, Gauge, KeyRound, RefreshCw, Save, Sparkles } from "lucide-react";
import { areas, defaultCustomWeights, scaleDescriptions } from "./data/matrix";
import { limits, trimToLimit } from "./lib/limits";
import { calculateScores, exportMarkdown, generateManualSummary, getWeights, rankedAreas, scoreToLevel, scoresByCategory } from "./lib/scoring";
import type { AssessmentState, AssessmentSummary, ModelConfig, RoleProfile, ScoreSuggestion } from "./types";
import "./styles.css";

type Page = "home" | "config" | "assessment" | "results";

const roleProfiles: RoleProfile[] = ["Business User", "Engineer", "AI Platform / Infrastructure", "ML Engineer", "Custom"];
const progressStorageKey = "ai-fluency-assessment-progress";

function makeInitialState(): AssessmentState {
  return {
    role: "Business User",
    customWeights: { ...defaultCustomWeights },
    responses: Object.fromEntries(areas.map((area) => [area.id, { answers: area.questions.map(() => ""), score: 0 }]))
  };
}

function normalizeState(saved: AssessmentState | null): AssessmentState {
  const initialState = makeInitialState();
  if (!saved) return initialState;
  return {
    ...initialState,
    ...saved,
    customWeights: { ...initialState.customWeights, ...(saved.customWeights ?? {}) },
    responses: Object.fromEntries(
      areas.map((area) => {
        const existing = saved.responses?.[area.id];
        const legacyAnswers = existing?.answer ? [existing.answer, ...area.questions.slice(1).map(() => "")] : undefined;
        const answers = existing?.answers ?? legacyAnswers ?? area.questions.map(() => "");
        return [
          area.id,
          {
            ...existing,
            score: existing?.score ?? 0,
            answers: area.questions.map((_, index) => trimToLimit(answers[index] ?? "", limits.questionAnswer))
          }
        ];
      })
    )
  };
}

function stampState(state: AssessmentState): AssessmentState {
  return { ...state, updatedAt: new Date().toISOString() };
}

function readLocalProgress() {
  try {
    const raw = window.localStorage.getItem(progressStorageKey);
    return raw ? normalizeState(JSON.parse(raw) as AssessmentState) : null;
  } catch {
    return null;
  }
}

function isNewer(candidate: AssessmentState | null, current: AssessmentState) {
  if (!candidate) return false;
  if (!current.updatedAt) return true;
  if (!candidate.updatedAt) return false;
  return Date.parse(candidate.updatedAt) > Date.parse(current.updatedAt);
}

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) }
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(error.message ?? response.statusText);
  }
  return response.json();
}

function App() {
  const [page, setPage] = React.useState<Page>("home");
  const [state, setState] = React.useState<AssessmentState>(() => readLocalProgress() ?? makeInitialState());
  const [config, setConfig] = React.useState<ModelConfig>({ provider: "manual" });
  const [notice, setNotice] = React.useState("");
  const [saveStatus, setSaveStatus] = React.useState<"idle" | "dirty" | "saving" | "saved" | "error">("idle");

  React.useEffect(() => {
    api<ModelConfig>("/api/config").then(setConfig).catch(() => undefined);
    api<AssessmentState | null>("/api/progress")
      .then((saved) => {
        const normalized = normalizeState(saved);
        setState((current) => (isNewer(normalized, current) ? normalized : current));
      })
      .catch(() => undefined);
  }, []);

  React.useEffect(() => {
    window.localStorage.setItem(progressStorageKey, JSON.stringify(state));
    if (!state.updatedAt) return;
    setSaveStatus("dirty");
    const timer = window.setTimeout(() => {
      setSaveStatus("saving");
      api("/api/progress", { method: "POST", body: JSON.stringify(state) })
        .then(() => setSaveStatus("saved"))
        .catch(() => setSaveStatus("error"));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [state]);

  const updateState: React.Dispatch<React.SetStateAction<AssessmentState>> = (next) => {
    setState((current) => stampState(typeof next === "function" ? next(current) : next));
  };

  const saveProgress = async () => {
    const nextState = stampState(state);
    setState(nextState);
    window.localStorage.setItem(progressStorageKey, JSON.stringify(nextState));
    await api("/api/progress", { method: "POST", body: JSON.stringify(nextState) });
    setSaveStatus("saved");
    setNotice("Progress saved locally.");
  };

  const reloadProgress = async () => {
    const saved = normalizeState(await api<AssessmentState | null>("/api/progress"));
    const local = readLocalProgress();
    const nextState = isNewer(local, saved) ? local : saved;
    setState(nextState ?? makeInitialState());
    setNotice("Progress refreshed.");
  };

  return (
    <div className="min-h-screen bg-linen text-ink">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(213,166,66,0.28),_transparent_34%),linear-gradient(135deg,_#f4efe5_0%,_#e8ded0_46%,_#d6e0d4_100%)]" />
      <header className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 md:flex-row md:items-center md:justify-between">
        <button onClick={() => setPage("home")} className="text-left">
          <p className="text-xs uppercase tracking-[0.35em] text-moss">AI Fluency</p>
          <h1 className="font-display text-3xl font-semibold">Assessment Workbench</h1>
        </button>
        <nav className="flex flex-wrap gap-2">
          {(["home", "config", "assessment", "results"] as Page[]).map((item) => (
            <button key={item} onClick={() => setPage(item)} className={`nav-pill ${page === item ? "nav-pill-active" : ""}`}>
              {item}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-16">
        {notice && <div className="mb-4 rounded-2xl border border-moss/20 bg-white/70 px-4 py-3 text-sm text-moss">{notice}</div>}
        {page === "home" && <Home onStart={() => setPage("assessment")} onConfigure={() => setPage("config")} />}
        {page === "config" && <ConfigPage config={config} onSaved={setConfig} />}
        {page === "assessment" && <AssessmentPage config={config} state={state} setState={updateState} saveStatus={saveStatus} onSave={saveProgress} onReload={reloadProgress} onResults={() => setPage("results")} />}
        {page === "results" && <ResultsPage state={state} config={config} />}
      </main>
    </div>
  );
}

function Home({ onStart, onConfigure }: { onStart: () => void; onConfigure: () => void }) {
  return (
    <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="card overflow-hidden p-8 md:p-12">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm text-linen">
          <Gauge size={16} /> Lane-specific, role-weighted scoring
        </div>
        <h2 className="max-w-3xl font-display text-5xl font-semibold leading-tight md:text-7xl">Measure practical AI fluency without flattening people into one label.</h2>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-ink/75">
          Assess 15 lanes across foundations, execution, judgment, governance, tools, operations, and building. ML/model training is one lane, not the whole definition of AI fluency. Vendor ecosystem skill is also tracked separately from general AI judgment.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button className="primary-btn" onClick={onStart}>
            Start Assessment <ArrowRight size={18} />
          </button>
          <button className="secondary-btn" onClick={onConfigure}>
            Configure Model <KeyRound size={18} />
          </button>
        </div>
      </div>
      <div className="card p-6">
        <h3 className="font-display text-2xl font-semibold">Scoring scale</h3>
        <div className="mt-5 space-y-3">
          {scaleDescriptions.map((description) => (
            <div key={description} className="rounded-2xl bg-white/70 p-4 text-sm text-ink/75">
              {description}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ConfigPage({ config, onSaved }: { config: ModelConfig; onSaved: (config: ModelConfig) => void }) {
  const [draft, setDraft] = React.useState<ModelConfig>(config);
  const [status, setStatus] = React.useState("");
  React.useEffect(() => setDraft(config), [config]);

  const save = async () => {
    const saved = await api<ModelConfig>("/api/config", { method: "POST", body: JSON.stringify(draft) });
    onSaved(saved);
    setDraft({ ...saved, apiKey: "" });
    setStatus("Configuration saved. Stored API keys are hidden after saving.");
  };

  const test = async () => {
    setStatus("Testing connection...");
    const result = await api<{ ok: boolean; message: string }>("/api/config/test", { method: "POST", body: JSON.stringify(draft) });
    setStatus(result.message);
  };

  return (
    <section className="card p-6 md:p-8">
      <h2 className="font-display text-4xl font-semibold">Model Configuration</h2>
      <p className="mt-3 max-w-3xl text-ink/70">Use manual mode for local scoring only, or connect any OpenAI-compatible `/chat/completions` API. Saved secrets are stored in local JSON and are not echoed back into the UI.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <label className="field">
          Provider
          <select value={draft.provider} onChange={(event) => setDraft({ ...draft, provider: event.target.value as ModelConfig["provider"] })}>
            <option value="openai">OpenAI-compatible API</option>
            <option value="local">Local model endpoint</option>
            <option value="manual">Manual mode</option>
          </select>
        </label>
        <label className="field">
          Model name
          <input maxLength={limits.modelName} value={draft.model ?? ""} onChange={(event) => setDraft({ ...draft, model: trimToLimit(event.target.value, limits.modelName) })} placeholder={draft.provider === "local" ? "llama3.1" : "gpt-4o-mini"} />
        </label>
        <label className="field md:col-span-2">
          Base URL
          <input maxLength={limits.baseUrl} value={draft.baseUrl ?? ""} onChange={(event) => setDraft({ ...draft, baseUrl: trimToLimit(event.target.value, limits.baseUrl) })} placeholder={draft.provider === "local" ? "http://localhost:11434/v1" : "https://api.openai.com/v1"} />
        </label>
        <label className="field md:col-span-2">
          API key {config.hasApiKey && <span className="text-xs text-moss">(saved key present)</span>}
          <input maxLength={limits.apiKey} type="password" value={draft.apiKey ?? ""} onChange={(event) => setDraft({ ...draft, apiKey: trimToLimit(event.target.value, limits.apiKey) })} placeholder={config.hasApiKey ? "Leave blank to keep saved key" : "Optional for local endpoints"} />
        </label>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button className="primary-btn" onClick={save}>
          <Save size={18} /> Save configuration
        </button>
        <button className="secondary-btn" onClick={test}>
          <CheckCircle2 size={18} /> Test connection
        </button>
      </div>
      {status && <p className="mt-4 rounded-2xl bg-white/70 p-4 text-sm text-moss">{status}</p>}
    </section>
  );
}

function AssessmentPage({
  config,
  state,
  setState,
  onSave,
  onReload,
  saveStatus,
  onResults
}: {
  config: ModelConfig;
  state: AssessmentState;
  setState: React.Dispatch<React.SetStateAction<AssessmentState>>;
  saveStatus: "idle" | "dirty" | "saving" | "saved" | "error";
  onSave: () => Promise<void>;
  onReload: () => Promise<void>;
  onResults: () => void;
}) {
  const { completion, unweighted } = calculateScores(state);
  const answeredQuestions = areas.reduce((sum, area) => sum + (state.responses[area.id]?.answers ?? []).filter((answer) => answer.trim()).length, 0);
  const totalQuestions = areas.reduce((sum, area) => sum + area.questions.length, 0);
  const updateResponse = (id: string, patch: Partial<AssessmentState["responses"][string]>) => {
    setState((current) => ({ ...current, responses: { ...current.responses, [id]: { ...current.responses[id], ...patch } } }));
  };

  const suggestScore = async (areaId: string) => {
    const area = areas.find((item) => item.id === areaId);
    if (!area) return;
    const suggestion = await api<ScoreSuggestion>("/api/suggest-score", {
      method: "POST",
      body: JSON.stringify({ area, answers: state.responses[areaId]?.answers ?? [] })
    });
    updateResponse(areaId, { suggestion, score: suggestion.suggested_score });
  };

  return (
    <section className="space-y-6">
      <div className="card p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-4xl font-semibold">Assessment</h2>
            <p className="mt-2 text-ink/70">Answer with concrete evidence when possible, then choose a score or ask the configured model for a strict suggestion.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="field min-w-64">
              Role profile
              <select value={state.role} onChange={(event) => setState((current) => ({ ...current, role: event.target.value as RoleProfile }))}>
                {roleProfiles.map((role) => (
                  <option key={role}>{role}</option>
                ))}
              </select>
            </label>
            <button className="secondary-btn self-end" onClick={onReload}>
              <RefreshCw size={18} /> Refresh progress
            </button>
            <button className="secondary-btn self-end" onClick={onSave}>
              <Save size={18} /> Save progress
            </button>
            <button className="primary-btn self-end" onClick={onResults}>
              Results <BarChart3 size={18} />
            </button>
          </div>
        </div>
        <div className="mt-6 h-3 overflow-hidden rounded-full bg-white">
          <div className="h-full bg-clay transition-all" style={{ width: `${Math.round(completion * 100)}%` }} />
        </div>
        <p className="mt-2 text-sm text-ink/60">
          {Math.round(completion * 100)}% scored. {answeredQuestions}/{totalQuestions} answers filled. Current unweighted average: {unweighted ? unweighted.toFixed(1) : "0.0"}/5. {saveStatus === "saving" ? "Saving..." : saveStatus === "saved" ? "Saved." : saveStatus === "error" ? "Save failed." : saveStatus === "dirty" ? "Unsaved changes..." : ""}
        </p>
      </div>

      {state.role === "Custom" && <CustomWeights state={state} setState={setState} />}

      <div className="grid gap-5">
        {areas.map((area) => {
          const response = state.responses[area.id] ?? { answers: area.questions.map(() => ""), score: 0 };
          return (
            <article key={area.id} className="card p-5 md:p-6">
              <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-moss">{area.category}</p>
                  <h3 className="mt-1 font-display text-3xl font-semibold">{area.name}</h3>
                  <p className="mt-2 text-ink/70">{area.measures}</p>
                  <div className="mt-4 space-y-3">
                    {area.questions.map((question, questionIndex) => {
                      const value = response.answers?.[questionIndex] ?? "";
                      return (
                        <label key={question} className="block rounded-2xl bg-white/65 p-3">
                          <span className="text-sm font-semibold text-ink/80">{question}</span>
                          <textarea
                            className="mt-3 min-h-32 w-full rounded-2xl border border-ink/10 bg-white/90 p-3 text-sm outline-none ring-clay/40 focus:ring-4"
                            maxLength={limits.questionAnswer}
                            value={value}
                            onChange={(event) => {
                              const nextAnswers = [...(response.answers ?? area.questions.map(() => ""))];
                              nextAnswers[questionIndex] = trimToLimit(event.target.value, limits.questionAnswer);
                              updateResponse(area.id, { answers: nextAnswers });
                            }}
                            placeholder="Short evidence-based answer. Examples, checks, boundaries, or known gaps."
                          />
                          <span className="mt-1 block text-right text-xs text-ink/45">{value.length}/{limits.questionAnswer}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="rounded-3xl bg-white/65 p-4">
                  <p className="font-semibold">Score</p>
                  <div className="mt-3 grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button key={score} onClick={() => updateResponse(area.id, { score })} className={`score-btn ${response.score === score ? "score-btn-active" : ""}`}>
                        {score}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 space-y-2 text-xs text-ink/65">
                    {([1, 2, 3, 4, 5] as const).map((score) => (
                      <p key={score}><strong>{score}:</strong> {area.levels[score]}</p>
                    ))}
                  </div>
                  <button className="mt-4 w-full secondary-btn justify-center disabled:cursor-not-allowed disabled:opacity-50" disabled={config.provider === "manual"} onClick={() => suggestScore(area.id)}>
                    <Sparkles size={16} /> Suggest Score
                  </button>
                  {response.suggestion && (
                    <div className="mt-4 rounded-2xl bg-linen p-4 text-sm">
                      <p className="font-semibold">Suggested {response.suggestion.suggested_score}/5 · {response.suggestion.confidence}</p>
                      <p className="mt-2 text-ink/70">{response.suggestion.reasoning_summary}</p>
                      <p className="mt-2 text-ink/70">{response.suggestion.improvement_suggestion}</p>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function CustomWeights({ state, setState }: { state: AssessmentState; setState: React.Dispatch<React.SetStateAction<AssessmentState>> }) {
  return (
    <div className="card p-5">
      <h3 className="font-display text-2xl font-semibold">Custom role weights</h3>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {areas.map((area) => (
          <label key={area.id} className="field">
            {area.name}
            <select value={state.customWeights[area.id] ?? 2} onChange={(event) => setState((current) => ({ ...current, customWeights: { ...current.customWeights, [area.id]: Number(event.target.value) } }))}>
              <option value={1}>Low</option>
              <option value={2}>Medium</option>
              <option value={3}>High</option>
            </select>
          </label>
        ))}
      </div>
    </div>
  );
}

function ResultsPage({ state, config }: { state: AssessmentState; config: ModelConfig }) {
  const [summary, setSummary] = React.useState<AssessmentSummary>(() => generateManualSummary(state));
  const [status, setStatus] = React.useState("");
  const scores = calculateScores(state);
  const categoryScores = scoresByCategory(state);
  const ranked = rankedAreas(state);
  const strongest = ranked.slice(0, 3);
  const weakest = [...ranked].sort((a, b) => a.score - b.score).slice(0, 3);
  const weights = getWeights(state.role, state.customWeights);

  React.useEffect(() => setSummary(generateManualSummary(state)), [state]);

  const generateSummary = async () => {
    if (config.provider === "manual") {
      setSummary(generateManualSummary(state));
      setStatus("Manual summary generated locally.");
      return;
    }
    const result = await api<AssessmentSummary>("/api/generate-summary", {
      method: "POST",
      body: JSON.stringify({
        role: state.role,
        weights,
        scores,
        categoryScores,
        strongest,
        weakest,
        responses: state.responses
      })
    });
    setSummary(result);
    setStatus("AI summary generated.");
  };

  const download = (filename: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-3">
        <ScoreCard label="Weighted score" score={scores.weighted} level={scoreToLevel(scores.weighted || scores.unweighted)} />
        <ScoreCard label="Unweighted score" score={scores.unweighted} level={`${(scores.unweighted * 2).toFixed(1)}/10`} />
        <div className="card p-6">
          <p className="text-sm uppercase tracking-[0.2em] text-moss">Role profile</p>
          <h3 className="mt-2 font-display text-3xl font-semibold">{state.role}</h3>
          <p className="mt-3 text-sm text-ink/70">Weighted scores highlight role-critical lanes while preserving separate strengths and gaps.</p>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-4xl font-semibold">Results</h2>
            <p className="mt-2 text-ink/70">Lane-specific results keep ML/model training and vendor fluency visible without making either the whole assessment.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="secondary-btn" onClick={generateSummary}>
              <Sparkles size={18} /> Generate summary
            </button>
            <button className="secondary-btn" onClick={() => download("ai-fluency-results.json", JSON.stringify({ summary, state, categoryScores }, null, 2), "application/json")}>
              <Download size={18} /> JSON
            </button>
            <button className="secondary-btn" onClick={() => download("ai-fluency-results.md", exportMarkdown(summary, state), "text/markdown")}>
              <Download size={18} /> Markdown
            </button>
          </div>
        </div>
        {status && <p className="mt-4 text-sm text-moss">{status}</p>}
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="card p-6">
          <h3 className="font-display text-2xl font-semibold">Scores by category</h3>
          <div className="mt-5 space-y-4">
            {categoryScores.map((item) => (
              <div key={item.category}>
                <div className="flex justify-between text-sm">
                  <span>{item.category}</span>
                  <span>{item.score.toFixed(1)}/5</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-white">
                  <div className="h-full bg-slateblue" style={{ width: `${(item.score / 5) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <h3 className="font-display text-2xl font-semibold">Assessment summary</h3>
          <p className="mt-4 text-lg font-semibold">{summary.overall_level}</p>
          <p className="mt-3 leading-7 text-ink/75">{summary.summary}</p>
          <p className="mt-4 rounded-2xl bg-white/70 p-4 text-sm text-ink/70">{summary.role_fit}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <LaneList title="Strongest 3 areas" items={strongest} tone="strong" />
        <LaneList title="Weakest 3 areas" items={weakest} tone="weak" />
      </div>
      <div className="card p-6">
        <h3 className="font-display text-2xl font-semibold">Suggested next steps</h3>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {summary.next_steps.map((step) => (
            <li key={step} className="rounded-2xl bg-white/70 p-4 text-sm text-ink/75">{step}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ScoreCard({ label, score, level }: { label: string; score: number; level: string }) {
  return (
    <div className="card p-6">
      <p className="text-sm uppercase tracking-[0.2em] text-moss">{label}</p>
      <h3 className="mt-2 font-display text-5xl font-semibold">{score.toFixed(1)}<span className="text-xl text-ink/50">/5</span></h3>
      <p className="mt-2 text-lg text-clay">{(score * 2).toFixed(1)}/10 · {level}</p>
    </div>
  );
}

function LaneList({ title, items, tone }: { title: string; items: Array<{ name: string; category: string; score: number }>; tone: "strong" | "weak" }) {
  return (
    <div className="card p-6">
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div key={item.name} className="rounded-2xl bg-white/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-ink/60">{item.category}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm ${tone === "strong" ? "bg-moss text-white" : "bg-gold/40 text-ink"}`}>{item.score}/5</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
