# Customer Service Agent

基于 LangChain JS 和通义千问的智能对话客服 Agent。

## 启动

```bash
npm install
cp .env.example .env
```

编辑 `.env`，填入阿里云百炼/DashScope API Key：

```bash
AI_API_KEY=你的百炼 Key
AI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
AI_MODEL=qwen-plus
AI_TIMEOUT_MS=30000
PORT=5188
```

CLI 对话：

```bash
npm run cli
```

HTTP 服务：

```bash
npm run dev
```

接口：

```bash
curl -X POST http://127.0.0.1:5188/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"sessionId":"demo","message":"我昨天买的保温杯什么时候发货？"}'
```

## 能力

- 多轮客服对话
- 本地 JSON 历史记忆
- 本地商品/品牌知识库
- LangChain tool 编排
- 通义千问 OpenAI-compatible 接口

## 测试

```bash
npm test
```
