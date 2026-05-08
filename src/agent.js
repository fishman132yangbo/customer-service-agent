import path from "node:path";
import { fileURLToPath } from "node:url";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { appendMessage, getMessages } from "./memory.js";
import { loadKnowledge } from "./knowledge.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const defaultHistoryPath = path.join(rootDir, "data", "history.json");
const defaultKnowledgePath = path.join(rootDir, "data", "knowledge.json");

export async function chat({
  sessionId = "default",
  message,
  model,
  historyPath = defaultHistoryPath,
  knowledgePath = defaultKnowledgePath
}) {
  const userMessage = String(message || "").trim();
  if (!userMessage) throw new Error("请输入用户消息");
  if (!model?.invoke) throw new Error("缺少可用模型");

  const history = await getMessages(historyPath, sessionId);
  const knowledge = await loadKnowledge(knowledgePath);
  const messages = buildMessages({ knowledge, history, userMessage });
  const result = await model.invoke(messages);
  const reply = extractContent(result);

  await appendMessage(historyPath, sessionId, "user", userMessage);
  await appendMessage(historyPath, sessionId, "assistant", reply);

  return {
    reply,
    sessionId
  };
}

export function buildMessages({ knowledge, history, userMessage }) {
  const historyText = history.length
    ? history.map(item => `${item.role === "assistant" ? "客服" : "顾客"}：${item.content}`).join("\n")
    : "暂无历史消息。";

  return [
    new SystemMessage(
      [
        "你是一个智能对话客服 agent。",
        "你必须结合知识库和历史消息回复顾客。",
        "不要编造商品功能、库存、物流状态、退款、赔偿、优惠或具体时间。",
        "如果信息不足，先礼貌追问关键字段。",
        "如果顾客不满或着急，先安抚，再给下一步。",
        "只回答顾客当前问题，不主动营销或追加无关卖点。",
        "少用表情符号，除非顾客语气明显轻松。",
        "回复要自然、简洁，可以直接发送给顾客。",
        "",
        knowledge
      ].join("\n")
    ),
    new HumanMessage(`历史消息：\n${historyText}\n\n顾客最新消息：${userMessage}`)
  ];
}

function extractContent(result) {
  if (typeof result === "string") return result.trim();
  if (typeof result?.content === "string") return result.content.trim();
  if (Array.isArray(result?.content)) {
    return result.content.map(part => (typeof part === "string" ? part : part.text || "")).join("").trim();
  }
  return "";
}
