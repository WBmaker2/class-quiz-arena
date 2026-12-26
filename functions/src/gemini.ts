export const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

/** Gemini가 요청을 거절한 이유. 응답 본문이나 키는 담지 않는다. */
export class GeminiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly reason: 'key' | 'quota' | 'other',
  ) {
    super(`Gemini request failed with status ${status}`);
  }
}

async function toRequestError(response: Response): Promise<GeminiRequestError> {
  const { status } = response;
  if (status === 401 || status === 403) return new GeminiRequestError(status, 'key');
  if (status === 429) return new GeminiRequestError(status, 'quota');
  // 잘못된 키는 400과 API_KEY_INVALID로 온다.
  const body = status === 400 ? await response.text().catch(() => '') : '';
  return new GeminiRequestError(status, body.includes('API_KEY_INVALID') ? 'key' : 'other');
}

/** Gemini에 프롬프트를 보내고 첫 후보의 텍스트를 돌려준다. */
export async function callGeminiText(prompt: string, apiKey: string): Promise<string> {
  const response = await fetch(GEMINI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  if (!response.ok) throw await toRequestError(response);
  const body = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = body.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('');
  if (!text) throw new Error('Gemini response had no text');
  return text;
}

/** 텍스트에서 첫 JSON 객체를 꺼내 파싱한다. */
export function extractJsonObject(text: string): unknown {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) throw new Error('Gemini response contained no JSON object');
  return JSON.parse(text.slice(start, end + 1));
}

/** 텍스트에서 첫 JSON 배열을 꺼내 파싱한다. */
export function extractJsonArray(text: string): unknown {
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start === -1 || end === -1 || end <= start) throw new Error('Gemini response contained no JSON array');
  return JSON.parse(text.slice(start, end + 1));
}
