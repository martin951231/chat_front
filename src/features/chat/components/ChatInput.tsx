
interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  loading?: boolean;
}
export default function ChatInput({
  value,
  onChange,
  onSend,
  onStop,
  loading = false,
}: ChatInputProps) {
  return (
    <div className="border-t border-slate-200 bg-white p-4">
      <div className="mx-auto flex w-full max-w-3xl items-end gap-3">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="输入你的问题..."
          className="min-h-[88px] flex-1 resize-none rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-slate-400"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if(loading) return; 
              onSend();
            }
          }}
        />

        {
          loading
          ?
            (
              <button
                type="button"
                onClick={onStop}
                className="rounded-2xl border border-red-300 px-5 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                停止
              </button>
            )
          : (
            <button
                      type="button"
                      onClick={onSend}
                      disabled={!value.trim()}
                      className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      发送
                    </button>
          )
        }
      </div>
    </div>
  );
}