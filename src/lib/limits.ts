export const limits = {
  questionAnswer: 420,
  apiKey: 240,
  baseUrl: 180,
  modelName: 120,
  summaryPayload: 32000
};

export function trimToLimit(value: string, limit: number) {
  return value.length > limit ? value.slice(0, limit) : value;
}
