import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { chat } from "../src/agent.js";

test("calls model with knowledge and previous session history", async () => {
  const historyPath = await tempFile("history.json");
  const knowledgePath = await tempFile("knowledge.json");
  await fs.writeFile(
    knowledgePath,
    JSON.stringify({ brand: "测试品牌", products: [{ name: "保温杯", facts: ["按订单顺序处理"] }] }),
    "utf8"
  );

  const calls = [];
  const model = {
    invoke: async messages => {
      calls.push(messages);
      return { content: "您好，订单会按顺序处理，暂不能承诺具体时间。" };
    }
  };

  await chat({
    sessionId: "s1",
    message: "我昨天已经下单了",
    model,
    historyPath,
    knowledgePath
  });

  const second = await chat({
    sessionId: "s1",
    message: "什么时候发货？",
    model,
    historyPath,
    knowledgePath
  });

  const serialized = calls.at(-1).map(message => message.content).join("\n");
  assert.equal(second.reply, "您好，订单会按顺序处理，暂不能承诺具体时间。");
  assert.match(serialized, /测试品牌/);
  assert.match(serialized, /我昨天已经下单了/);
  assert.match(serialized, /什么时候发货/);
});

async function tempFile(name) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "cs-agent-"));
  return path.join(dir, name);
}
