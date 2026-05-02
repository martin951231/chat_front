import type { Character, ChatMessage } from "../types/chat.types";

export const mockCharacters: Character[] = [
    {
        id: "role-1",
        name: "渣男",
        description: "跟你聊天",
        model: "gpt-5.4",
      },
  {
    id: "role-2",
    name: "面试教练",
    description: "帮你模拟 AI 工程师面试问答",
    model: "gpt-4.1",
  },
  {
    id: "role-3",
    name: "产品搭子",
    description: "帮你梳理需求、页面和交互",
    model: "deepseek-chat",
  },
  {
    id: "role-4",
    name: "代码助手",
    description: "帮你补全前端工程代码",
    model: "qwen-max",
  },
];

export const mockMessages: ChatMessage[] = [
  {
    id: "msg-1",
    role: "assistant",
    content: "你好，我是你的 AI 助手。今天想继续做聊天页，还是先聊接口封装？",
    createdAt: "2026-04-09 10:00:00",
    status: "success",
  },
  {
    id: "msg-2",
    role: "user",
    content: "先把聊天页 UI 骨架搭出来。",
    createdAt: "2026-04-09 10:00:10",
    status: "success",
  },
];