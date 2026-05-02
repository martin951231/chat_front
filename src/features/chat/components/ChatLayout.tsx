"use client";

import { Toaster } from "react-hot-toast";
import { useChat } from "../hooks/useChat";
import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import ChatMessageList from "./ChatMessageList";
import RoleSidebar from "./RoleSidebar";

export default function ChatLayout() {
  const {
    characters,
    activeCharacter,
    activeCharacterId,
    messages,
    inputValue,
    loading,
    setInputValue,
    handleSelectCharacter,
    handleSendMessage,
    handleStopGenerate,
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
        <RoleSidebar
          characters={characters}
          activeCharacterId={activeCharacterId}
          onSelect={handleSelectCharacter}
        />

        <main className="flex min-w-0 flex-1 flex-col">
          <ChatHeader activeCharacter={activeCharacter} />

          <div className="min-h-0 flex-1 p-4">
            <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
              <ChatMessageList messages={messages} loading={loading} />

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