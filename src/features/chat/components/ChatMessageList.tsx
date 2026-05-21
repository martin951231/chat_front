import { useEffect, useRef } from "react";

import type { ChatMessage } from "../types/chat.types";
import ChatMessageItem from "./ChatMessageItem";

interface ChatMessageListProps {
  messages: ChatMessage[];
  loading?: boolean;
  onRegenerate?: (messageId: number | string) => void;
}

export default function ChatMessageList({
  messages,
  loading = false,
  onRegenerate,
}: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        {messages.map((message) => (
          <ChatMessageItem
            key={message.id}
            message={message}
            loading={loading}
            onRegenerate={onRegenerate}
          />
        ))}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}