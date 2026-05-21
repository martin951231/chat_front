import type { Character, ChatMessage } from "../types/chat.types";

export const mockCharacters: Character[] = [
  {
    code: "role-1",
    name: "聊天助手",
    description: "陪你轻松聊天",
    traits: [],
    model: "gpt-5.4",
  },
  {
    code: "role-2",
    name: "面试教练",
    description: "帮你模拟 AI 工程师面试问答",
    traits: [],
    model: "gpt-4.1",
  },
  {
    code: "role-3",
    name: "产品搭子",
    description: "帮你梳理需求、页面和交互",
    traits: [],
    model: "deepseek-chat",
  },
  {
    code: "role-4",
    name: "代码助手",
    description: "帮你补全前端工程代码",
    traits: [],
    model: "qwen-max",
  },
];

export const mockMessages: ChatMessage[] = [
  {
    id: "msg-1",
    sessionId: 1,
    role: "assistant",
    content: "你好，我是你的 AI 助手。今天想继续做聊天页，还是先聊接口封装？",
    createdAt: "2026-04-09 10:00:00",
    status: "success",
  },
  {
    id: "msg-2",
    sessionId: 1,
    role: "user",
    content: "先把聊天页 UI 骨架搭出来。",
    createdAt: "2026-04-09 10:00:10",
    status: "success",
  },
];
