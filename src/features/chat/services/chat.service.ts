import { http } from "@/shared/lib/request";

import type {
  Character,
  CharacterApiItem,
  CharacterListResponse,
  ChatMessage,
  SendMessageParams,
} from "../types/chat.types";

const CHARACTER_LIST_URL = "/characters";
const CHAT_SEND_URL = "/chat";

interface ChatSendRequestBody {
  session_id: string;
  character_code: string;
  message: string;
}

interface ChatSendResponse {
  reply: string;
}

function mapCharacterApiItem(item: CharacterApiItem): Character {
  return {
    id: item.code,
    code: item.code,
    name: item.name,
    avatar: item.avatar,
    description: item.description,
    background: item.personality?.background,
    speakingStyle: item.personality?.speaking_style,
    traits: item.personality?.traits ?? [],
    model: item.llm?.model,
    temperature: item.llm?.temperature,
    topP: item.llm?.top_p,
    maxTokens: item.llm?.max_tokens,
    systemPrompt: item.prompt?.system_prompt,
    rolePrompt: item.prompt?.role_prompt,
  };
}

export async function fetchCharacters(): Promise<Character[]> {
  const data = await http.get<CharacterListResponse>(CHARACTER_LIST_URL, {
    skipErrorToast: true,
  });
  return data.map(mapCharacterApiItem);
}

export async function fetchChatMessages(): Promise<ChatMessage[]> {
  return [
    {
      id: "1",
      sessionId: "1",
      role: "assistant",
      content: "你好，我是你的 AI 助手。",
      status: "success",
      createdAt: new Date().toISOString(),
    },
  ];
}

export async function sendChatMessage(
  params: SendMessageParams,
): Promise<ChatMessage> {
  const data = await http.post<ChatSendResponse, ChatSendRequestBody>(
    CHAT_SEND_URL,
    {
      session_id: params.sessionId,
      character_code: params.characterCode,
      message: params.userMessage,
    },
  );

  return {
    id: Date.now().toString(),
    sessionId: params.sessionId,
    role: "assistant",
    status: "success",
    content: data.reply,
    createdAt: new Date().toISOString(),
  };
}