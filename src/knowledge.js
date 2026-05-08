import fs from "node:fs/promises";

export async function loadKnowledge(filePath) {
  try {
    const data = JSON.parse(await fs.readFile(filePath, "utf8"));
    return formatKnowledge(data);
  } catch (error) {
    if (error.code === "ENOENT") return "暂无知识库。";
    throw error;
  }
}

function formatKnowledge(data) {
  const lines = [];
  if (data.brand) lines.push(`品牌信息：${data.brand}`);
  if (Array.isArray(data.policies) && data.policies.length) {
    lines.push("客服规则：");
    lines.push(...data.policies.map(item => `- ${item}`));
  }
  if (Array.isArray(data.products) && data.products.length) {
    lines.push("商品信息：");
    for (const product of data.products) {
      lines.push(`- ${product.name || "未命名商品"}：${(product.facts || []).join("；")}`);
    }
  }
  return lines.join("\n") || "暂无知识库。";
}
