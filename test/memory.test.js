import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { appendMessage, clearSession, getMessages } from "../src/memory.js";

test("stores and reads messages by session", async () => {
  const filePath = await tempFile();

  await appendMessage(filePath, "a", "user", "你好");
  await appendMessage(filePath, "a", "assistant", "您好");
  await appendMessage(filePath, "b", "user", "另一个会话");

  const messages = await getMessages(filePath, "a");

  assert.equal(messages.length, 2);
  assert.equal(messages[0].content, "你好");
  assert.equal(messages[1].role, "assistant");
});

test("clears one session without touching others", async () => {
  const filePath = await tempFile();

  await appendMessage(filePath, "a", "user", "要清空");
  await appendMessage(filePath, "b", "user", "保留");
  await clearSession(filePath, "a");

  assert.deepEqual(await getMessages(filePath, "a"), []);
  assert.equal((await getMessages(filePath, "b")).length, 1);
});

async function tempFile() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "cs-agent-memory-"));
  return path.join(dir, "history.json");
}
