"use client"

import type { Character } from "../types/chat.types";

interface ChatHeaderProps {
  activeCharacter: Character | null;
}

export default function ChatHeader({ activeCharacter }: ChatHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {activeCharacter?.name ?? "未选择角色"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {activeCharacter?.description ?? "请选择一个角色开始对话"}
          </p>
        </div>

        <div className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600">
          模型：{activeCharacter?.model ?? "--"}
        </div>
      </div>
    </header>
  );
}