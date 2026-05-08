import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chat } from "./agent.js";
import { loadEnv, getConfig } from "./config.js";
import { createModel } from "./model.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

loadEnv(rootDir);

const config = getConfig();
if (!config.apiKey) {
  console.error("缺少 AI_API_KEY，请先配置 .env。");
  process.exit(1);
}

const rl = readline.createInterface({ input, output });
const sessionId = `cli-${Date.now()}`;
const model = createModel(config);

console.log("智能客服 Agent 已启动。输入 exit 退出。");

while (true) {
  const message = (await rl.question("顾客> ")).trim();
  if (!message) continue;
  if (["exit", "quit", "退出"].includes(message.toLowerCase())) break;

  try {
    const result = await chat({ sessionId, message, model });
    console.log(`客服> ${result.reply}\n`);
  } catch (error) {
    console.error(`错误> ${error.message}\n`);
  }
}

rl.close();
