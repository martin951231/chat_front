"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";

import type { ChatSession } from "../types/chat.types";

interface SessionSidebarProps {
  sessions: ChatSession[];
  activeSessionId: number | null;
  loading: boolean;
  disabled: boolean;
  onSelectSession: (sessionId: number) => void;
  onCreateSession: () => void;
  onDeleteSession: (sessionId: number) => void;
  onRenameSession: (sessionId: number, title: string) => void;
}

export default function SessionSidebar({
  sessions,
  activeSessionId,
  loading,
  disabled,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
  onRenameSession,
}: SessionSidebarProps) {
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const startEdit = (session: ChatSession) => {
    if (disabled) return;

    setEditingSessionId(session.id);
    setEditingTitle(session.title);
  };

  const cancelEdit = () => {
    setEditingSessionId(null);
    setEditingTitle("");
  };

  const submitEdit = () => {
    if (editingSessionId === null) return;

    onRenameSession(editingSessionId, editingTitle);
    cancelEdit();
  };

  const formatTime = (value: string) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col bg-slate-50">
      <div className="shrink-0 border-b border-slate-200 bg-white px-5 py-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-950">会话列表</h2>

          {loading ? (
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              加载中
            </span>
          ) : null}
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={onCreateSession}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Plus className="h-4 w-4" />
          新建会话
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4 pr-3">
        {sessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-6 text-center text-sm text-slate-400">
            暂无会话
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => {
              const active = session.id === activeSessionId;
              const editing = session.id === editingSessionId;

              return (
                <div
                  key={session.id}
                  className={[
                    "rounded-2xl border p-3 shadow-sm transition",
                    active
                      ? "border-slate-950 bg-slate-950 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:shadow-md",
                  ].join(" ")}
                >
                  {editing ? (
                    <div className="space-y-2">
                      <input
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            submitEdit();
                          }

                          if (event.key === "Escape") {
                            cancelEdit();
                          }
                        }}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                        autoFocus
                      />

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={submitEdit}
                          className="rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-medium text-white"
                        >
                          保存
                        </button>

                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"
                        >
                          <X className="h-3 w-3" />
                          取消
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onSelectSession(session.id)}
                        className="block w-full text-left disabled:cursor-not-allowed"
                      >
                        <div className="truncate text-sm font-semibold">
                          {session.title || "未命名会话"}
                        </div>

                        <div
                          className={[
                            "mt-1 truncate text-xs",
                            active ? "text-slate-300" : "text-slate-400",
                          ].join(" ")}
                        >
                          {formatTime(session.updatedAt)}
                        </div>
                      </button>

                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => startEdit(session)}
                          className={[
                            "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition disabled:cursor-not-allowed",
                            active
                              ? "bg-white/10 text-slate-200 hover:bg-white/15"
                              : "bg-slate-100 text-slate-500 hover:bg-slate-200",
                          ].join(" ")}
                        >
                          <Pencil className="h-3 w-3" />
                          重命名
                        </button>

                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onDeleteSession(session.id)}
                          className={[
                            "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition disabled:cursor-not-allowed",
                            active
                              ? "bg-red-400/10 text-red-100 hover:bg-red-400/20"
                              : "bg-red-50 text-red-500 hover:bg-red-100",
                          ].join(" ")}
                        >
                          <Trash2 className="h-3 w-3" />
                          删除
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
