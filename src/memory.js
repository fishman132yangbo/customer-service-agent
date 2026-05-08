import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export async function getMessages(filePath, sessionId, limit = 20) {
  const records = await readStore(filePath);
  return (records[sessionId] || []).slice(-limit);
}

export async function appendMessage(filePath, sessionId, role, content) {
  const records = await readStore(filePath);
  const messages = records[sessionId] || [];
  const message = {
    id: crypto.randomUUID(),
    role,
    content,
    createdAt: new Date().toISOString()
  };

  records[sessionId] = [...messages, message].slice(-100);
  await writeStore(filePath, records);
  return message;
}

export async function clearSession(filePath, sessionId) {
  const records = await readStore(filePath);
  delete records[sessionId];
  await writeStore(filePath, records);
}

async function readStore(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

async function writeStore(filePath, records) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(records, null, 2)}\n`, "utf8");
}
