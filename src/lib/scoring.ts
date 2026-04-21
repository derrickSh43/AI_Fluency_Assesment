import { areas, roleWeights } from "../data/matrix";
import type { AssessmentState, AssessmentSummary, RoleProfile } from "../types";

export function scoreToLevel(score: number) {
  if (score < 2) return "AI Aware";
  if (score < 3) return "AI Beginner";
  if (score < 3.7) return "AI Functional";
  if (score < 4.4) return "AI Advanced";
  return "AI Expert";
}

export function getWeights(role: RoleProfile, customWeights: Record<string, number>) {
  return role === "Custom" ? customWeights : roleWeights[role];
}

export function getScoredAreas(state: AssessmentState) {
  return areas
    .map((area) => ({ area, response: state.responses[area.id] }))
    .filter((item) => item.response?.score > 0);
}

export function calculateScores(state: AssessmentState) {
  const scored = getScoredAreas(state);
  const weights = getWeights(state.role, state.customWeights);
  const unweighted = scored.length ? scored.reduce((sum, item) => sum + item.response.score, 0) / scored.length : 0;
  const weightSum = scored.reduce((sum, item) => sum + (weights[item.area.id] ?? 1), 0);
  const weighted = weightSum ? scored.reduce((sum, item) => sum + item.response.score * (weights[item.area.id] ?? 1), 0) / weightSum : 0;
  return { unweighted, weighted, completion: scored.length / areas.length };
}

export function scoresByCategory(state: AssessmentState) {
  const groups = new Map<string, number[]>();
  getScoredAreas(state).forEach(({ area, response }) => {
    groups.set(area.category, [...(groups.get(area.category) ?? []), response.score]);
  });
  return Array.from(groups.entries()).map(([category, scores]) => ({
    category,
    score: scores.reduce((sum, score) => sum + score, 0) / scores.length
  }));
}

export function rankedAreas(state: AssessmentState) {
  return getScoredAreas(state)
    .map(({ area, response }) => ({ name: area.name, category: area.category, score: response.score }))
    .sort((a, b) => b.score - a.score);
}

export function generateManualSummary(state: AssessmentState): AssessmentSummary {
  const { unweighted, weighted } = calculateScores(state);
  const ranked = rankedAreas(state);
  const strongest = ranked.slice(0, 3);
  const weakest = [...ranked].sort((a, b) => a.score - b.score).slice(0, 3);
  const level = scoreToLevel(weighted || unweighted);
  const gaps = weakest.map((item) => item.name).join(", ") || "not enough scored lanes";
  return {
    overall_level: level,
    weighted_score: weighted.toFixed(1),
    unweighted_score: unweighted.toFixed(1),
    strongest_areas: strongest.map((item) => item.name),
    weakest_areas: weakest.map((item) => item.name),
    summary: `This profile currently maps to ${level}. It is lane-specific, not a single generic AI-user label: the strongest evidence is in ${strongest.map((item) => item.name).join(", ") || "unscored lanes"}, while the clearest gaps are ${gaps}. ML/model training and vendor fluency are treated as separate lanes rather than proxies for overall fluency.`,
    role_fit: `${state.role} weighting emphasizes the lanes most relevant to that role. Compare weighted and unweighted scores to see whether role-critical areas are stronger or weaker than the general profile.`,
    next_steps: weakest.map((item) => `Improve ${item.name}: add concrete examples, validation habits, boundaries, and repeatable workflows that match level ${Math.min(5, item.score + 1)}.`)
  };
}

export function exportMarkdown(summary: AssessmentSummary, state: AssessmentState) {
  const categoryLines = scoresByCategory(state)
    .map((item) => `- ${item.category}: ${item.score.toFixed(1)}/5 (${(item.score * 2).toFixed(1)}/10)`)
    .join("\n");
  const areaLines = rankedAreas(state)
    .map((item) => `- ${item.name}: ${item.score}/5 (${item.category})`)
    .join("\n");
  return `# AI Fluency Assessment

Role profile: ${state.role}
Overall level: ${summary.overall_level}
Weighted score: ${summary.weighted_score}/5 (${(Number(summary.weighted_score) * 2).toFixed(1)}/10)
Unweighted score: ${summary.unweighted_score}/5 (${(Number(summary.unweighted_score) * 2).toFixed(1)}/10)

## Summary
${summary.summary}

## Role Fit
${summary.role_fit}

## Scores by Category
${categoryLines}

## Lane Scores
${areaLines}

## Strongest Lanes
${summary.strongest_areas.map((name) => `- ${name}`).join("\n")}

## Weakest Lanes
${summary.weakest_areas.map((name) => `- ${name}`).join("\n")}

## Next Steps
${summary.next_steps.map((step) => `- ${step}`).join("\n")}
`;
}
