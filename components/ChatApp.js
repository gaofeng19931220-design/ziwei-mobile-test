"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "ziwei-mobile-test-chat-v1";

const STARTERS = [
  "我已满18岁",
  "我想看2026年运势",
  "我想重点看事业、财运、感情",
  "出生日期：1991年11月27日"
];

const WELCOME_MESSAGE = {
  role: "assistant",
  content:
    "紫微一动·可起一盘\n\n在开始前，我需要先确认一件事：你是否已满18岁？本服务仅面向成年人开放。确认已满18岁后，我再继续帮你做资料确认和排盘。"
};

export default function ChatApp() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState("");
  const listRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) {
        setMessages(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading]);

  async function sendMessage(customText) {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setErrorText("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "请求失败");
      }

      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch (error) {
      const tip = error?.message || "请求失败，请稍后重试";
      setErrorText(tip);
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content:
            "当前请求没有成功发出。\n\n请先检查：\n1. 你是否已经在部署平台里填写了 OPENAI_API_KEY\n2. 网络是否正常\n3. 是否已经重新部署\n\n如果还是不行，把报错截图给我，我再继续帮你改。"
        }
      ]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function clearChat() {
    const next = [WELCOME_MESSAGE];
    setMessages(next);
    setErrorText("");
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  async function copyChat() {
    const text = messages
      .map((item) => `${item.role === "user" ? "我" : "智能体"}：\n${item.content}`)
      .join("\n\n--------------------\n\n");
    await navigator.clipboard.writeText(text);
    alert("已复制整段对话");
  }

  function downloadChat() {
    const text = messages
      .map((item) => `${item.role === "user" ? "我" : "智能体"}：\n${item.content}`)
      .join("\n\n--------------------\n\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "紫微解盘对话记录.txt";
    a.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <main className="page-shell">
      <section className="hero-card">
        <div className="hero-topline">仅限成年人使用</div>
        <h1>紫微解盘大师智能体</h1>
        <p className="hero-subtitle">
          黑金玄学风 · 手机端测试版
        </p>
        <div className="hero-badges">
          <span>先确认成年</span>
          <span>再采集资料</span>
          <span>再排盘解读</span>
        </div>
      </section>

      <section className="chat-card">
        <div className="chat-toolbar">
          <div>
            <div className="toolbar-title">咨询对话</div>
            <div className="toolbar-desc">建议先发送：我已满18岁</div>
          </div>
          <div className="toolbar-actions">
            <button onClick={copyChat} className="ghost-button">复制</button>
            <button onClick={downloadChat} className="ghost-button">下载</button>
            <button onClick={clearChat} className="ghost-button danger">清空</button>
          </div>
        </div>

        <div ref={listRef} className="message-list">
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`message-row ${message.role === "user" ? "user" : "assistant"}`}
            >
              <div className="message-bubble">
                <div className="message-role">
                  {message.role === "user" ? "我" : "紫微解盘大师智能体"}
                </div>
                <div className="message-text">{message.content}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message-row assistant">
              <div className="message-bubble">
                <div className="message-role">紫微解盘大师智能体</div>
                <div className="message-text shimmer">正在整理资料、排盘口径与回答内容…</div>
              </div>
            </div>
          )}
        </div>

        <div className="starter-wrap">
          {STARTERS.map((item) => (
            <button key={item} className="starter-chip" onClick={() => sendMessage(item)}>
              {item}
            </button>
          ))}
        </div>

        {errorText ? <div className="error-box">{errorText}</div> : null}

        <div className="input-wrap">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="请输入内容。发送时建议分点写：出生年月日、出生时间、阳历/农历、出生地、性别、时间来源、重点问题。"
            rows={4}
          />
          <button onClick={() => sendMessage()} className="send-button" disabled={!canSend}>
            {loading ? "发送中..." : "发送"}
          </button>
        </div>
      </section>

      <section className="tips-card">
        <h2>这版已经帮你做好了什么</h2>
        <ul>
          <li>手机端可直接打开使用</li>
          <li>黑金玄学风页面</li>
          <li>内置你的完整提示词</li>
          <li>已打包 5 份知识文档文本</li>
          <li>对话自动保存在本机浏览器</li>
        </ul>
        <p>
          这是测试版。先跑通体验，后面你再决定要不要升级成：用户登录、付费解锁、自动生成 Word 报告、正式域名版本。
        </p>
      </section>
    </main>
  );
}
