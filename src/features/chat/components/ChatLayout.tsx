"use client";

import { Toaster } from "react-hot-toast";

import { useChat } from "../hooks/useChat";
import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import ChatMessageList from "./ChatMessageList";
import Demo from "./Demo";
import RoleSidebar from "./RoleSidebar";
import SessionSidebar from "./SessionSidebar";

export default function ChatLayout() {
  const {
    characters,
    activeCharacter,
    activeCharacterCode,

    sessions,
    activeSession,
    activeSessionId,

    messages,
    inputValue,

    loading,
    sessionLoading,
    messageLoading,

    setInputValue,

    handleSelectCharacter,
    handleSelectSession,
    handleCreateSession,
    handleDeleteSession,
    handleRenameSession,
    handleSendMessage,
    handleStopGenerate,
    handleRegenerateMessage,
  } = useChat();

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            fontSize: "14px",
          },
        }}
      />

      <div className="flex h-screen bg-slate-100">
        <Demo />
        <aside className="hidden h-screen w-[360px] shrink-0 flex-col border-r border-slate-200 bg-slate-50/80 shadow-sm lg:flex">
          <RoleSidebar
            characters={characters}
            activeCharacterCode={activeCharacterCode}
            onSelect={handleSelectCharacter}
          />

          <SessionSidebar
            sessions={sessions}
            activeSessionId={activeSessionId}
            loading={sessionLoading}
            disabled={loading}
            onSelectSession={handleSelectSession}
            onCreateSession={handleCreateSession}
            onDeleteSession={handleDeleteSession}
            onRenameSession={handleRenameSession}
          />
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <ChatHeader activeCharacter={activeCharacter} />

          <div className="min-h-0 flex-1 p-4">
            <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-4 py-3">
                <div className="text-sm font-medium text-slate-900">
                  {activeSession?.title || "未选择会话"}
                </div>

                <div className="mt-1 text-xs text-slate-500">
                  {messageLoading
                    ? "正在加载会话消息..."
                    : activeSessionId
                      ? "当前会话已就绪"
                      : "请先新建或选择一个会话"}
                </div>
              </div>

              <ChatMessageList
                messages={messages}
                loading={loading || messageLoading}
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
          </div>
        </main>
      </div>
    </>
  );
}
