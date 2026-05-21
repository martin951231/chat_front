import { http } from "@/shared/lib/request";

export interface CharacterConfigItem {
  code: string;
  name: string;
  avatar?: string;
  description?: string;
  personality: {
    traits?: string[];
    background?: string;
    speaking_style?: string;
  };
  llm: {
    model?: string;
    temperature?: number;
    top_p?: number;
    max_tokens?: number;
  };
  prompt: {
    system_prompt?: string;
    world_view_prompt?: string;
    role_prompt?: string;
  };
}

export interface CharacterConfigPayload {
  code: string;
  name: string;
  avatar: string;
  description: string;
  personality: {
    traits: string[];
    background: string;
    speaking_style: string;
  };
  llm: {
    model: string;
    temperature: number;
    top_p: number;
    max_tokens: number;
  };
  prompt: {
    system_prompt: string;
    world_view_prompt: string;
    role_prompt: string;
  };
}

const CHARACTER_CONFIGS_URL = "/characters/configs";
const CHARACTERS_URL = "/characters";

export async function fetchCharacterConfigs(): Promise<CharacterConfigItem[]> {
  return http.get<CharacterConfigItem[]>(CHARACTER_CONFIGS_URL, {
    skipErrorToast: true,
  });
}

export async function createCharacter(
  payload: CharacterConfigPayload,
): Promise<CharacterConfigItem> {
  return http.post<CharacterConfigItem, CharacterConfigPayload>(
    CHARACTERS_URL,
    payload,
    {
      retry: 0,
    },
  );
}

export async function updateCharacter(
  code: string,
  payload: Omit<CharacterConfigPayload, "code">,
): Promise<CharacterConfigItem> {
  return http.put<CharacterConfigItem, Omit<CharacterConfigPayload, "code">>(
    `${CHARACTERS_URL}/${encodeURIComponent(code)}`,
    payload,
    {
      retry: 0,
    },
  );
}

export async function deleteCharacter(code: string): Promise<void> {
  await http.delete<void>(`${CHARACTERS_URL}/${encodeURIComponent(code)}`, {
    retry: 0,
  });
}
