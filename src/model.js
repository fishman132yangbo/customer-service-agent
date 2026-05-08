import { ChatOpenAI } from "@langchain/openai";

export function createModel(config) {
  return new ChatOpenAI({
    apiKey: config.apiKey,
    model: config.model,
    temperature: 0.4,
    timeout: config.timeoutMs,
    streamUsage: false,
    configuration: {
      baseURL: config.baseUrl
    }
  });
}
