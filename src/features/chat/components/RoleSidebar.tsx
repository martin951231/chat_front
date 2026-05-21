"use client";

import type { Character } from "../types/chat.types";

interface RoleSidebarProps {
  characters: Character[];
  activeCharacterCode: string;
  onSelect: (characterCode: string) => void;
}

export default function RoleSidebar({
  characters,
  activeCharacterCode,
  onSelect,
}: RoleSidebarProps) {
  return (
    <section className="flex min-h-0 basis-1/3 flex-col border-b border-slate-200 bg-white">
      <div className="shrink-0 px-5 pb-3 pt-5">
        <h2 className="text-lg font-semibold text-slate-950">角色中心</h2>
        <p className="mt-1 text-sm leading-5 text-slate-500">
          选择不同角色，后续接不同 Prompt 与模型
        </p>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-4 pr-3">
        {characters.map((item) => {
          const isActive = item.code === activeCharacterCode;

          return (
            <button
              key={item.code}
              type="button"
              onClick={() => onSelect(item.code)}
              className={`w-full rounded-2xl border p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                isActive
                  ? "border-slate-950 bg-slate-950 text-white"
                  : "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{item.name}</h3>

                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    isActive
                      ? "bg-white/10 text-slate-200"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {item.model ?? "default"}
                </span>
              </div>

              <p
                className={`mt-2 text-sm ${
                  isActive ? "text-slate-200" : "text-slate-500"
                }`}
              >
                {item.description || "暂无角色描述"}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
