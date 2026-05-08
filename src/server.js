import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chat } from "./agent.js";
import { loadEnv, getConfig } from "./config.js";
import { createModel } from "./model.js";
import { clearSession, getMessages } from "./memory.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const historyPath = path.join(rootDir, "data", "history.json");

loadEnv(rootDir);

const config = getConfig();
const model = createModel(config);

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");

    if (req.method === "POST" && url.pathname === "/api/chat") {
      const payload = await readJson(req);
      if (!config.apiKey) {
        sendJson(res, 400, { error: "缺少 AI_API_KEY，请先配置 .env。" });
        return;
      }
      const result = await chat({
        sessionId: payload.sessionId || "default",
        message: payload.message,
        model
      });
      sendJson(res, 200, result);
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/history") {
      const sessionId = url.searchParams.get("sessionId") || "default";
      sendJson(res, 200, { sessionId, messages: await getMessages(historyPath, sessionId, 100) });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/history/clear") {
      const payload = await readJson(req);
      const sessionId = payload.sessionId || "default";
      await clearSession(historyPath, sessionId);
      sendJson(res, 200, { ok: true, sessionId });
      return;
    }

    sendJson(res, 404, { error: "Not found" });
  } catch (error) {
    sendJson(res, resolveStatus(error), { error: normalizeError(error) });
  }
});

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("请求内容过大"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        reject(new Error("JSON 格式无效"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function resolveStatus(error) {
  if (/请输入|JSON|请求内容/.test(error.message || "")) return 400;
  return error.status || 502;
}

function normalizeError(error) {
  const message = error.cause?.message || error.message || "服务错误";
  if (/timeout|timed out|Connect Timeout|Abort/i.test(message)) {
    return "模型接口连接超时，请检查网络、AI_BASE_URL 或 API Key。";
  }
  return message;
}

const host = "127.0.0.1";
server.listen(config.port, host, () => {
  console.log(`Customer service agent API running at http://${host}:${config.port}`);
});
