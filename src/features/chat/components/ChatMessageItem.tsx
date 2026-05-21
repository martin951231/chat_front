import type { ChatMessage } from "../types/chat.types";
import MarkdownMessage from "./MarkdownMessage";

interface ChatMessageItemProps {
  message: ChatMessage;
  loading?: boolean;
  onRegenerate?: (messageId: number | string) => void;
}

export default function ChatMessageItem({
  message,
  loading = false,
  onRegenerate,
}: ChatMessageItemProps) {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";
  const isStreaming = message.status === "streaming";

  const canRegenerate = isAssistant && !loading && !isStreaming && onRegenerate;

  const messageBody = isStreaming ? (
    <p className="whitespace-pre-wrap break-words">AI 正在思考中...</p>
  ) : isUser ? (
    <p className="whitespace-pre-wrap break-words">{message.content}</p>
  ) : (
    <MarkdownMessage content={message.content} />
  );

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm ${
          isUser
            ? "bg-slate-900 text-white"
            : "border border-slate-200 bg-white text-slate-800"
        }`}
      >
        {messageBody}

        {message.status === "error" && (
          <div className="mt-2 text-xs text-red-500">生成失败，请稍后重试</div>
        )}

        {message.status === "aborted" && (
          <div className="mt-2 text-xs text-amber-500">已停止生成</div>
        )}

        <div
          className={`mt-2 text-xs ${
            isUser ? "text-slate-300" : "text-slate-400"
          }`}
        >
          {message.createdAt}
        </div>

        {isAssistant && (
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              disabled={!canRegenerate}
              onClick={() => onRegenerate?.(message.id)}
              className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              重新生成
            </button>
          </div>
        )}
      </div>
    </div>
  );
}