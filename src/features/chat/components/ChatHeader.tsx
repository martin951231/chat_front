"use client";

import Link from "next/link";
import { Settings } from "lucide-react";

import { Button } from "@/shared/ui/button";

import type { Character } from "../types/chat.types";

interface ChatHeaderProps {
  activeCharacter: Character | null;
}

export default function ChatHeader({ activeCharacter }: ChatHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold text-slate-900">
            {activeCharacter?.name ?? "未选择角色"}
          </h1>
          <p className="mt-1 truncate text-sm text-slate-500">
            {activeCharacter?.description ?? "请选择一个角色开始对话"}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/character-settings">
              <Settings />
              角色设定
            </Link>
          </Button>

          <div className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600">
            模型：{activeCharacter?.model ?? "--"}
          </div>
        </div>
      </div>
    </header>
  );
}
