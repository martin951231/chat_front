"use client";

import ChatInput from "./ChatInput";
import ChatMessageList from "./ChatMessageList";
// import { useChat } from "../hooks/useChat";
import { useChat } from "@/features/chat/hooks/useChat";

export default function ChatPanel() {
  const {
    messages,
    inputValue,
    setInputValue,
    loading,
    handleSendMessage,
    handleRegenerateMessage,
    handleStopGenerate,
  } = useChat();

  return (
    <div className="mx-auto flex h-[80vh] w-full max-w-4xl flex-col p-6">
      <h1 className="mb-4 text-2xl font-bold">AI 聊天室</h1>

      <ChatMessageList
        messages={messages}
        loading={loading}
        onRegenerate={handleRegenerateMessage}
      />

      <ChatInput
        value={inputValue}
        onChange={setInputValue}
        onSend={handleSendMessage}
        onStop={handleStopGenerate}
        loading={loading}
      />
    </div>
  );
}