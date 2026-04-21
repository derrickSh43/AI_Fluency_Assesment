export type Provider = "openai" | "local" | "manual";
export type RoleProfile = "Business User" | "Engineer" | "AI Platform / Infrastructure" | "ML Engineer" | "Custom";
export type WeightLabel = "Low" | "Medium" | "High" | "Low-Medium";
export type Confidence = "low" | "medium" | "high";

export interface FluencyArea {
  id: string;
  name: string;
  category: string;
  measures: string;
  questions: string[];
  levels: Record<1 | 2 | 3 | 4 | 5, string>;
}

export interface AreaResponse {
  answers: string[];
  answer?: string;
  score: number;
  suggestion?: ScoreSuggestion;
}

export interface AssessmentState {
  role: RoleProfile;
  customWeights: Record<string, number>;
  responses: Record<string, AreaResponse>;
  updatedAt?: string;
}

export interface ModelConfig {
  provider: Provider;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  savedAt?: string;
  hasApiKey?: boolean;
}

export interface ScoreSuggestion {
  suggested_score: number;
  confidence: Confidence;
  reasoning_summary: string;
  evidence: string[];
  improvement_suggestion: string;
}

export interface AssessmentSummary {
  overall_level: string;
  weighted_score: string;
  unweighted_score: string;
  strongest_areas: string[];
  weakest_areas: string[];
  summary: string;
  role_fit: string;
  next_steps: string[];
}
