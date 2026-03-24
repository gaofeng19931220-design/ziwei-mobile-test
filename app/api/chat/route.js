import OpenAI from "openai";
import { BASE_SYSTEM_PROMPT, APP_LAYER_PROMPT } from "@/lib/system-prompt";
import { buildKnowledgePrompt } from "@/lib/knowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function trimMessages(messages = []) {
  const filtered = Array.isArray(messages)
    ? messages.filter((item) => item && typeof item.content === "string" && ["user", "assistant"].includes(item.role))
    : [];

  return filtered.slice(-16);
}

export async function POST(request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";

    if (!apiKey) {
      return Response.json(
        { error: "缺少 OPENAI_API_KEY。请先在部署平台里填写环境变量。" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const messages = trimMessages(body?.messages);

    if (!messages.length) {
      return Response.json({ error: "消息内容为空。" }, { status: 400 });
    }

    const client = new OpenAI({ apiKey });

    const instructions = [
      BASE_SYSTEM_PROMPT,
      APP_LAYER_PROMPT,
      "以下是当前可直接调用的内置知识文档，请优先依据这些内容进行判断：",
      buildKnowledgePrompt()
    ].join("\n\n");

    const response = await client.responses.create({
      model,
      reasoning: { effort: "low" },
      instructions,
      input: messages.map((item) => ({
        role: item.role,
        content: item.content
      }))
    });

    const reply = response.output_text?.trim();

    if (!reply) {
      return Response.json(
        { error: "模型没有返回可显示文本，请稍后重试。" },
        { status: 500 }
      );
    }

    return Response.json({ reply });
  } catch (error) {
    const status = error?.status || 500;
    const message =
      error?.message ||
      error?.error?.message ||
      "服务器发生错误，请稍后再试。";

    return Response.json({ error: message }, { status });
  }
}
