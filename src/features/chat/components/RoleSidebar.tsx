"ues client"

import type { Character } from "../types/chat.types";

interface RoleSidebarProps {
    characters: Character[];
    activeCharacterId: string;
    onSelect: (characterId: string) => void;
}

export default function RoleSidebar({
    characters,
    activeCharacterId,
    onSelect,
}:RoleSidebarProps)
{
    return (
        <aside className="hidden w-80 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
            <div className="border-b border-slate-200 p-4">
                <h2 className="text-lg font-semibold text-slate-900">角色中心</h2>
                <p className="mt-1 text-sm text-slate-500">
                选择不同角色，后续接不同 Prompt 与模型
                </p>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4" >
            {
                characters.map((item)=>{
                    const isActive = item.id === activeCharacterId;
                    return (
                        <button 
                            key={item.id}
                            type="button"
                            onClick={()=>onSelect(item.id)}
                            className={`w-full rounded-2xl border p-4 text-left transition ${
                                isActive
                                ? "border-slate-900 bg-slate-900 text-white"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="font-medium">{item.name}</h3>
                                <span
                                className={`text-xs ${
                                    isActive ? "text-slate-200" : "text-slate-400"
                                }`}
                                >
                                {/* {item.model ?? "default"} */}
                                </span>
                            </div>

                            <p
                                className={`mt-2 text-sm ${
                                    isActive ? "text-slate-200" : "text-slate-500"
                                }`}
                            >
                                {item.description}
                            </p>
                        </button>
                    );
                })
            }
            </div>
            <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
                当前阶段：UI 骨架搭建
            </div>
        </aside>
    );
}