"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

import { Button } from "@/shared/ui/button";

import {
  createCharacter,
  deleteCharacter,
  fetchCharacterConfigs,
  updateCharacter,
  type CharacterConfigItem,
  type CharacterConfigPayload,
} from "../services/character-settings.service";

type CharacterDraft = CharacterConfigPayload & {
  isNew?: boolean;
};

function toDraft(character: CharacterConfigItem): CharacterDraft {
  return {
    code: character.code,
    name: character.name,
    avatar: character.avatar ?? "",
    description: character.description ?? "",
    personality: {
      traits: character.personality.traits ?? [],
      background: character.personality.background ?? "",
      speaking_style: character.personality.speaking_style ?? "",
    },
    llm: {
      model: character.llm.model ?? "qwen3-max-2026-01-23",
      temperature: character.llm.temperature ?? 0.8,
      top_p: character.llm.top_p ?? 0.9,
      max_tokens: character.llm.max_tokens ?? 1000,
    },
    prompt: {
      system_prompt: character.prompt.system_prompt ?? "",
      world_view_prompt: character.prompt.world_view_prompt ?? "",
      role_prompt: character.prompt.role_prompt ?? "",
    },
  };
}

function createEmptyDraft(index: number): CharacterDraft {
  return {
    code: `new_character_${index}`,
    name: "新角色",
    avatar: "",
    description: "",
    personality: {
      traits: [],
      background: "",
      speaking_style: "",
    },
    llm: {
      model: "qwen3-max-2026-01-23",
      temperature: 0.8,
      top_p: 0.9,
      max_tokens: 1000,
    },
    prompt: {
      system_prompt: "",
      world_view_prompt: "",
      role_prompt: "",
    },
    isNew: true,
  };
}

function normalizeDraft(draft: CharacterDraft): CharacterConfigPayload {
  return {
    code: draft.code.trim(),
    name: draft.name.trim(),
    avatar: draft.avatar.trim(),
    description: draft.description.trim(),
    personality: {
      traits: draft.personality.traits,
      background: draft.personality.background.trim(),
      speaking_style: draft.personality.speaking_style.trim(),
    },
    llm: {
      model: draft.llm.model.trim() || "qwen3-max-2026-01-23",
      temperature: draft.llm.temperature,
      top_p: draft.llm.top_p,
      max_tokens: draft.llm.max_tokens,
    },
    prompt: {
      system_prompt: draft.prompt.system_prompt.trim(),
      world_view_prompt: draft.prompt.world_view_prompt.trim(),
      role_prompt: draft.prompt.role_prompt.trim(),
    },
  };
}

function hasPrompt(draft: CharacterDraft): boolean {
  return Boolean(
    draft.prompt.system_prompt.trim() ||
      draft.prompt.world_view_prompt.trim() ||
      draft.prompt.role_prompt.trim(),
  );
}

export default function CharacterSettingsPage() {
  const [drafts, setDrafts] = useState<CharacterDraft[]>([]);
  const [activeCode, setActiveCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadCharacters() {
      try {
        const data = await fetchCharacterConfigs();

        if (!mounted) return;

        const nextDrafts = data.map(toDraft);
        setDrafts(nextDrafts);
        setActiveCode(nextDrafts[0]?.code ?? "");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "角色配置加载失败");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadCharacters();

    return () => {
      mounted = false;
    };
  }, []);

  const activeDraft = useMemo(
    () => drafts.find((item) => item.code === activeCode) ?? null,
    [activeCode, drafts],
  );

  function patchActiveDraft(
    updater: (draft: CharacterDraft) => CharacterDraft,
  ) {
    setDrafts((current) =>
      current.map((draft) => (draft.code === activeCode ? updater(draft) : draft)),
    );
  }

  function handleAddCharacter() {
    const draft = createEmptyDraft(drafts.length + 1);
    setDrafts((current) => [...current, draft]);
    setActiveCode(draft.code);
  }

  async function handleSave() {
    if (!activeDraft || saving) return;

    const payload = normalizeDraft(activeDraft);

    if (!payload.code) {
      toast.error("角色编码不能为空");
      return;
    }

    if (!payload.name) {
      toast.error("角色名字不能为空");
      return;
    }

    setSaving(true);

    try {
      const updated = activeDraft.isNew
        ? await createCharacter(payload)
        : await updateCharacter(activeDraft.code, {
            name: payload.name,
            avatar: payload.avatar,
            description: payload.description,
            personality: payload.personality,
            llm: payload.llm,
            prompt: payload.prompt,
          });

      const nextDraft = toDraft(updated);
      setDrafts((current) =>
        current.map((draft) =>
          draft.code === activeDraft.code ? nextDraft : draft,
        ),
      );
      setActiveCode(updated.code);
      toast.success("已保存");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!activeDraft || deleting) return;

    if (activeDraft.isNew) {
      setDrafts((current) => {
        const next = current.filter((item) => item.code !== activeDraft.code);
        setActiveCode(next[0]?.code ?? "");
        return next;
      });
      return;
    }

    const confirmed = window.confirm(`确定删除角色「${activeDraft.name}」吗？`);
    if (!confirmed) return;

    setDeleting(true);

    try {
      await deleteCharacter(activeDraft.code);
      setDrafts((current) => {
        const next = current.filter((item) => item.code !== activeDraft.code);
        setActiveCode(next[0]?.code ?? "");
        return next;
      });
      toast.success("已删除");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "删除失败");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <Toaster position="top-center" toastOptions={{ duration: 2400 }} />

      <main className="min-h-screen bg-slate-100 text-slate-950">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5">
            <div>
              <h1 className="text-lg font-semibold tracking-normal">角色设定</h1>
              <p className="text-sm text-slate-500">Character Prompts</p>
            </div>

            <Button asChild variant="outline" size="sm">
              <Link href="/">
                <ArrowLeft />
                返回聊天
              </Link>
            </Button>
          </div>
        </header>

        <div className="mx-auto grid w-full max-w-6xl gap-4 px-5 py-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="min-h-[240px] rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div className="text-sm font-medium text-slate-900">角色</div>
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                onClick={handleAddCharacter}
                disabled={loading}
                title="新增角色"
              >
                <Plus />
              </Button>
            </div>

            <div className="max-h-[calc(100vh-150px)] overflow-y-auto p-3">
              {loading ? (
                <div className="flex h-28 items-center justify-center text-sm text-slate-500">
                  <Loader2 className="mr-2 animate-spin" />
                  加载中
                </div>
              ) : drafts.length ? (
                <div className="space-y-2">
                  {drafts.map((draft) => {
                    const isActive = draft.code === activeCode;

                    return (
                      <button
                        key={draft.code}
                        type="button"
                        onClick={() => setActiveCode(draft.code)}
                        className={`w-full rounded-md border px-3 py-3 text-left transition ${
                          isActive
                            ? "border-slate-950 bg-slate-950 text-white"
                            : "border-slate-200 bg-white text-slate-950 hover:border-slate-400"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">
                              {draft.name || "未命名角色"}
                            </div>
                            <div
                              className={`mt-1 truncate text-xs ${
                                isActive ? "text-slate-300" : "text-slate-500"
                              }`}
                            >
                              {draft.code || "未设置编码"}
                            </div>
                          </div>

                          {hasPrompt(draft) ? (
                            <Check className="size-4 shrink-0" />
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="px-3 py-10 text-center text-sm text-slate-500">
                  暂无角色
                </div>
              )}
            </div>
          </aside>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
              <div className="min-w-0">
                <div className="text-sm text-slate-500">
                  {activeDraft?.code ?? "--"}
                </div>
                <h2 className="mt-1 truncate text-xl font-semibold text-slate-950">
                  {activeDraft?.name ?? "未选择角色"}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  {activeDraft?.description || "编辑角色名字和 Prompt 设定"}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDelete}
                  disabled={!activeDraft || deleting}
                >
                  {deleting ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                  <Trash2 />
                  )}
                  删除
                </Button>

                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={!activeDraft || saving}
                >
                  {saving ? <Loader2 className="animate-spin" /> : <Save />}
                  保存
                </Button>
              </div>
            </div>

            {activeDraft ? (
              <div className="space-y-5 p-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-slate-900">
                      角色编码
                    </span>
                    <input
                      value={activeDraft.code}
                      disabled={!activeDraft.isNew}
                      onChange={(event) => {
                        const nextCode = event.target.value.trim();
                        setDrafts((current) =>
                          current.map((draft) =>
                            draft.code === activeCode
                              ? { ...draft, code: nextCode }
                              : draft,
                          ),
                        );
                        setActiveCode(nextCode);
                      }}
                      className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10 disabled:bg-slate-50"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-medium text-slate-900">
                      角色名字
                    </span>
                    <input
                      value={activeDraft.name}
                      onChange={(event) =>
                        patchActiveDraft((draft) => ({
                          ...draft,
                          name: event.target.value,
                        }))
                      }
                      className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-sm font-medium text-slate-900">
                    角色描述
                  </span>
                  <input
                    value={activeDraft.description}
                    onChange={(event) =>
                      patchActiveDraft((draft) => ({
                        ...draft,
                        description: event.target.value,
                      }))
                    }
                    className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10"
                  />
                </label>

                <div className="grid gap-4">
                  <PromptTextarea
                    label="System Prompt"
                    value={activeDraft.prompt.system_prompt}
                    placeholder="角色的基础行为准则、边界、总体目标。"
                    onChange={(value) =>
                      patchActiveDraft((draft) => ({
                        ...draft,
                        prompt: {
                          ...draft.prompt,
                          system_prompt: value,
                        },
                      }))
                    }
                  />

                  <PromptTextarea
                    label="世界观约束"
                    value={activeDraft.prompt.world_view_prompt}
                    placeholder="例如：角色处于三国时代；回答需遵循当时政治、地理、礼法与战争背景，不引用现代互联网概念。"
                    onChange={(value) =>
                      patchActiveDraft((draft) => ({
                        ...draft,
                        prompt: {
                          ...draft.prompt,
                          world_view_prompt: value,
                        },
                      }))
                    }
                  />

                  <PromptTextarea
                    label="Role Prompt"
                    value={activeDraft.prompt.role_prompt}
                    placeholder="角色扮演细节、口吻、互动方式。"
                    onChange={(value) =>
                      patchActiveDraft((draft) => ({
                        ...draft,
                        prompt: {
                          ...draft.prompt,
                          role_prompt: value,
                        },
                      }))
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="flex h-[420px] items-center justify-center text-sm text-slate-500">
                请选择或新增一个角色
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

function PromptTextarea({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-900">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 min-h-40 w-full resize-y rounded-md border border-slate-300 bg-white px-3 py-3 text-sm leading-6 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-slate-950 focus:ring-2 focus:ring-slate-950/10"
      />
    </label>
  );
}
