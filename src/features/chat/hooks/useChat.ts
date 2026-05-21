"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import {
  cancelChatGeneration,
  createSession,
  deleteSession,
  fetchCharacters,
  fetchChatMessages,
  fetchSessions,
  regenerateChatMessage,
  renameSession,
  sendChatMessage,
} from "../services/chat.service";
import type { Character, ChatMessage, ChatSession } from "../types/chat.types";

interface CurrentGeneration {
  type: "send" | "regenerate";
  clientRequestId: string;
  userMessageId?: number | string;
  assistantMessageId: number | string;
  previousAssistantMessage?: ChatMessage;
}

function createClientRequestId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `client-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isAbortRequestError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return (
    error.name === "AbortError" ||
    error.message === "请求已取消" ||
    error.message === "用户取消生成"
  );
}

export function useChat() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [activeCharacterCode, setActiveCharacterCode] = useState<string>("");

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");

  const [loading, setLoading] = useState(false);
  const [characterLoading, setCharacterLoading] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);

  const pendingRequestRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const currentGenerationRef = useRef<CurrentGeneration | null>(null);

  const activeCharacter = useMemo(() => {
    if (!activeCharacterCode) return null;

    return characters.find((item) => item.code === activeCharacterCode) ?? null;
  }, [characters, activeCharacterCode]);

  const activeSession = useMemo(() => {
    if (activeSessionId === null) return null;

    return sessions.find((item) => item.id === activeSessionId) ?? null;
  }, [sessions, activeSessionId]);

  useEffect(() => {
    let ignore = false;

    async function loadCharacters() {
      setCharacterLoading(true);

      try {
        const list = await fetchCharacters();

        if (ignore) return;

        setCharacters(list);

        if (list.length > 0) {
          setActiveCharacterCode(list[0].code);
        } else {
          setActiveCharacterCode("");
          setSessions([]);
          setActiveSessionId(null);
          setMessages([]);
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

  const loadSessions = useCallback(async (characterCode: string) => {
    if (!characterCode) return;

    setSessionLoading(true);

    try {
      const list = await fetchSessions(characterCode);

      setSessions(list);

      if (list.length > 0) {
        setActiveSessionId(list[0].id);
      } else {
        setActiveSessionId(null);
        setMessages([]);
      }
    } catch (error) {
      console.error("加载会话列表失败:", error);
      setSessions([]);
      setActiveSessionId(null);
      setMessages([]);
    } finally {
      setSessionLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!activeCharacterCode) return;

    setSessions([]);
    setActiveSessionId(null);
    setMessages([]);

    loadSessions(activeCharacterCode);
  }, [activeCharacterCode, loadSessions]);

  useEffect(() => {
    if (activeSessionId === null) {
      setMessages([]);
      return;
    }

    const sessionId = activeSessionId;
    let ignore = false;

    async function loadMessages() {
      setMessageLoading(true);

      try {
        const list = await fetchChatMessages(sessionId);

        if (ignore) return;

        setMessages(list);
      } catch (error) {
        console.error("加载会话消息失败:", error);

        if (!ignore) {
          setMessages([]);
        }
      } finally {
        if (!ignore) {
          setMessageLoading(false);
        }
      }
    }

    loadMessages();

    return () => {
      ignore = true;
    };
  }, [activeSessionId]);

  const handleSelectCharacter = (characterCode: string) => {
    if (loading) return;
    if (characterCode === activeCharacterCode) return;

    setActiveCharacterCode(characterCode);
  };

  const handleSelectSession = (sessionId: number) => {
    if (loading) return;
    if (sessionId === activeSessionId) return;

    setActiveSessionId(sessionId);
  };

  const handleCreateSession = async () => {
    if (!activeCharacter) {
      toast.error("请先选择一个角色");
      return;
    }

    if (loading) return;

    try {
      const newSession = await createSession({
        characterCode: activeCharacter.code,
        title: "新会话",
      });

      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      setMessages([]);

      toast.success("新建会话成功");
    } catch (error) {
      console.error("新建会话失败:", error);
    }
  };

  const handleDeleteSession = async (sessionId: number) => {
    if (loading) return;

    try {
      await deleteSession(sessionId);

      setSessions((prev) => {
        const nextSessions = prev.filter((item) => item.id !== sessionId);

        if (sessionId === activeSessionId) {
          const nextActiveSession = nextSessions[0];

          setActiveSessionId(nextActiveSession?.id ?? null);

          if (!nextActiveSession) {
            setMessages([]);
          }
        }

        return nextSessions;
      });

      toast.success("删除会话成功");
    } catch (error) {
      console.error("删除会话失败:", error);
    }
  };

  const handleRenameSession = async (sessionId: number, title: string) => {
    const nextTitle = title.trim();

    if (!nextTitle) {
      toast.error("会话名称不能为空");
      return;
    }

    if (loading) return;

    try {
      const updatedSession = await renameSession({
        sessionId,
        title: nextTitle,
      });

      setSessions((prev) =>
        prev.map((item) => (item.id === sessionId ? updatedSession : item)),
      );

      toast.success("重命名成功");
    } catch (error) {
      console.error("重命名会话失败:", error);
    }
  };

  const removeCurrentGenerationMessages = () => {
    const currentGeneration = currentGenerationRef.current;

    if (!currentGeneration) return;

    if (currentGeneration.type !== "send") return;

    setMessages((prev) =>
      prev.filter(
        (message) =>
          message.id !== currentGeneration.userMessageId &&
          message.id !== currentGeneration.assistantMessageId,
      ),
    );
  };

  const restoreRegeneratingMessage = () => {
    const currentGeneration = currentGenerationRef.current;

    if (!currentGeneration) return;
    if (currentGeneration.type !== "regenerate") return;
    if (!currentGeneration.previousAssistantMessage) return;

    setMessages((prev) =>
      prev.map((message) =>
        message.id === currentGeneration.assistantMessageId
          ? currentGeneration.previousAssistantMessage!
          : message,
      ),
    );
  };

  const handleSendMessage = async () => {
    const text = inputValue.trim();

    if (!text) return;

    if (!activeCharacter) {
      toast.error("请先选择一个角色");
      return;
    }

    if (activeSessionId === null) {
      toast.error("请先新建或选择一个会话");
      return;
    }

    if (pendingRequestRef.current || loading) return;

    pendingRequestRef.current = true;
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const clientRequestId = createClientRequestId();

    const now = new Date().toISOString();
    const userMessageId = `msg-${Date.now()}`;
    const assistantMessageId = `msg-${Date.now()}-reply`;

    currentGenerationRef.current = {
      type: "send",
      clientRequestId,
      userMessageId,
      assistantMessageId,
    };

    const userMessage: ChatMessage = {
      id: userMessageId,
      sessionId: activeSessionId,
      role: "user",
      content: text,
      createdAt: now,
      status: "success",
    };

    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      sessionId: activeSessionId,
      role: "assistant",
      content: "",
      createdAt: now,
      status: "streaming",
    };

    setInputValue("");
    setMessages((prev) => [...prev, userMessage, assistantMessage]);

    try {
      const replyMessage = await sendChatMessage({
        sessionId: activeSessionId,
        characterCode: activeCharacter.code,
        userMessage: text,
        clientRequestId,
        signal: controller.signal,
      });

      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantMessageId
            ? {
                ...replyMessage,
                status: "success",
              }
            : message,
        ),
      );
    } catch (error) {
      const isAbort = isAbortRequestError(error);

      if (isAbort) {
        removeCurrentGenerationMessages();
        return;
      }

      setMessages((prev) =>
        prev.map((message) =>
          message.id === assistantMessageId
            ? {
                ...message,
                content: "消息生成失败，请稍后重试。",
                status: "error",
              }
            : message,
        ),
      );
    } finally {
      setLoading(false);
      pendingRequestRef.current = false;
      abortControllerRef.current = null;
      currentGenerationRef.current = null;
    }
  };

  const handleRegenerateMessage = async (messageId: number | string) => {
    if (activeSessionId === null) {
      toast.error("请先选择一个会话");
      return;
    }

    if (pendingRequestRef.current || loading) return;

    const targetMessage = messages.find((message) => message.id === messageId);

    if (!targetMessage) {
      toast.error("未找到要重新生成的消息");
      return;
    }

    if (targetMessage.role !== "assistant") {
      toast.error("只能重新生成 AI 回复");
      return;
    }

    if (typeof targetMessage.id !== "number") {
      toast.error("这条消息还没有保存到数据库，暂时不能重新生成");
      return;
    }

    pendingRequestRef.current = true;
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const clientRequestId = createClientRequestId();

    currentGenerationRef.current = {
      type: "regenerate",
      clientRequestId,
      assistantMessageId: targetMessage.id,
      previousAssistantMessage: targetMessage,
    };

    setMessages((prev) =>
      prev.map((message) =>
        message.id === targetMessage.id
          ? {
              ...message,
              content: "",
              status: "streaming",
            }
          : message,
      ),
    );

    try {
      const regeneratedMessage = await regenerateChatMessage({
        sessionId: activeSessionId,
        messageId: targetMessage.id,
        clientRequestId,
        signal: controller.signal,
      });

      setMessages((prev) =>
        prev.map((message) =>
          message.id === targetMessage.id
            ? {
                ...regeneratedMessage,
                status: "success",
              }
            : message,
        ),
      );

      toast.success("重新生成成功");
    } catch (error) {
      const isAbort = isAbortRequestError(error);

      if (isAbort) {
        restoreRegeneratingMessage();
        return;
      }

      setMessages((prev) =>
        prev.map((message) =>
          message.id === targetMessage.id
            ? {
                ...message,
                content: targetMessage.content || "重新生成失败，请稍后重试。",
                status: "error",
              }
            : message,
        ),
      );
    } finally {
      setLoading(false);
      pendingRequestRef.current = false;
      abortControllerRef.current = null;
      currentGenerationRef.current = null;
    }
  };

  const handleStopGenerate = async () => {
    if (!loading) return;

    const currentGeneration = currentGenerationRef.current;

    if (!currentGeneration) {
      abortControllerRef.current?.abort();
      return;
    }

    try {
      await cancelChatGeneration(currentGeneration.clientRequestId);
    } catch (error) {
      console.error("取消后端生成任务失败:", error);
    } finally {
      abortControllerRef.current?.abort();

      if (currentGeneration.type === "send") {
        removeCurrentGenerationMessages();
      }

      if (currentGeneration.type === "regenerate") {
        restoreRegeneratingMessage();
      }

      setLoading(false);
      pendingRequestRef.current = false;
    }
  };

  return {
    characters,
    activeCharacter,
    activeCharacterCode,

    sessions,
    activeSession,
    activeSessionId,

    messages,
    inputValue,

    loading,
    characterLoading,
    sessionLoading,
    messageLoading,

    setInputValue,

    handleSelectCharacter,
    handleSelectSession,
    handleCreateSession,
    handleDeleteSession,
    handleRenameSession,
    handleSendMessage,
    handleRegenerateMessage,
    handleStopGenerate,
  };
}