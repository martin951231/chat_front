import type { ChatMessage } from "../types/chat.types";
import MarkdownMessage from "./MarkdownMessage";

interface ChatMessageItemProps {
  message: ChatMessage;
}

export default function ChatMessageItem({
  message,
}: ChatMessageItemProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
          isUser
            ? "bg-slate-900 text-white"
            : "border border-slate-200 bg-white text-slate-800"
        }`}
      >
            <p className="whitespace-pre-wrap break-words">
        {message.status === "streaming"
          ? (
            <p className="whitespace-pre-wrap break-words">AI 正在思考中...</p>
          ) : isUser ?
            (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ):
            (
              <MarkdownMessage content={message.content}></MarkdownMessage>
            )
          }
      </p>

      {message.status === "error" && (
        <div className="mt-2 text-xs text-red-500">
          生成失败，请稍后重试
        </div>
      )}

      {message.status === "aborted" && (
        <div className="mt-2 text-xs text-amber-500">
          已停止生成
        </div>
      )}
        <div
          className={`mt-2 text-xs ${
            isUser ? "text-slate-300" : "text-slate-400"
          }`}
        >
          {message.createdAt}
        </div>
      </div>
    </div>
  );
}