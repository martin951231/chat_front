"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { mockMessages } from "../constants/mock";
import { fetchCharacters, sendChatMessage } from "../services/chat.service";
import type { Character, ChatMessage } from "../types/chat.types";

const DEFAULT_SESSION_ID = "1";

export function useChat() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [activeCharacterId, setActiveCharacterId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [characterLoading, setCharacterLoading] = useState(false);

  // 同步锁，防止 loading 还没更新时重复点击
  const pendingRequestRef = useRef(false);

  // 保存当前请求控制器，用于“停止生成”
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadCharacters() {
      setCharacterLoading(true);

      try {
        const list = await fetchCharacters();
      
        if (ignore) return;

        setCharacters(list);

        if (list.length > 0) {
          setActiveCharacterId(list[0].id);
        }
      } catch (error) {
        console.error("加载角色列表失败:", error);
      } finally {
        if (!ignore) {
          setCharacterLoading(false);
        }
      }
    }

    loadCharacters();

    return () => {
      ignore = true;
    };
  }, []);

  const activeCharacter = useMemo(() => {
    return characters.find((item) => item.id === activeCharacterId) ?? null;
  }, [characters, activeCharacterId]);

  const handleSelectCharacter = (characterId: string) => {
    if (loading) return;
    setActiveCharacterId(characterId);
  };

  const handleSendMessage = async () => {
    const text = inputValue.trim();

    // 防空值
    if (!text) return;

    // 没有选中角色，不允许发送
    if (!activeCharacter) return;

    // 防止并发
    if (pendingRequestRef.current || loading) return;

    pendingRequestRef.current = true;
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const now = new Date().toISOString();

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sessionId: DEFAULT_SESSION_ID,
      role: "user",
      content: text,
      createdAt: now,
      status: "success",
    };

    const assistantMessage: ChatMessage = {
      id: `msg-${Date.now()}-reply`,
      sessionId: DEFAULT_SESSION_ID,
      role: "assistant",
      content: "",
      createdAt: now,
      status: "streaming",
    };

    setInputValue("");
    setMessages((prev) => [...prev, userMessage, assistantMessage]);

    try {
      const replyMessage = await sendChatMessage({
        sessionId: DEFAULT_SESSION_ID,
        characterCode: activeCharacter.code,
        userMessage: text,
      });

      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantMessage.id
            ? {
                ...message,
                content: replyMessage.content,
                status: "success",
              }
            : message,
        ),
      );
    } catch (error) {
      const isAbort =
        error instanceof DOMException && error.name === "AbortError";

      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantMessage.id
            ? {
                ...message,
                content: isAbort ? "本次生成已停止" : "消息生成失败，请稍后重试。",
                status: isAbort ? "aborted" : "error",
              }
            : message,
        ),
      );
    } finally {
      setLoading(false);
      pendingRequestRef.current = false;
      abortControllerRef.current = null;
    }
  };

  const handleStopGenerate = () => {
    if (!loading) return;
    abortControllerRef.current?.abort();
  };

  return {
    characters,
    activeCharacter,
    activeCharacterId,
    messages,
    inputValue,
    loading,
    characterLoading,
    setInputValue,
    handleSelectCharacter,
    handleSendMessage,
    handleStopGenerate,
  };
}