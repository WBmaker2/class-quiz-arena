import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const docs = vi.hoisted(() => new Map<string, Record<string, unknown>>());

vi.mock('./admin', () => {
  const ref = (path: string) => ({
    path,
    get: async () => ({ exists: docs.has(path), data: () => docs.get(path) }),
  });
  return {
    db: {
      doc: ref,
      collection: (name: string) => ({ doc: (id: string) => ref(`${name}/${id}`) }),
      runTransaction: async (fn: (tx: unknown) => Promise<void>) =>
        fn({
          get: (r: ReturnType<typeof ref>) => r.get(),
          set: (r: ReturnType<typeof ref>, value: Record<string, unknown>) => docs.set(r.path, value),
        }),
    },
  };
});

import { aiTutor } from './aiTutor';
import { gradeEssay } from './autoGrading';
import { generateArena } from './generateArena';

const OWN_KEY = 'AIzaTeacherOwnKey_1234567890-abcdef';
const SHARED_KEY = 'AIzaSharedServerKey_1234567890abcde';

const arenaInput = { grade: 3, subject: '수학', standards: ['[4수01-03]'], count: 10 };
const callables = [
  { name: 'generateArena', fn: generateArena, input: arenaInput },
  { name: 'aiTutor', fn: aiTutor, input: { questionText: '1+1은?', correctAnswer: '2' } },
  { name: 'gradeEssay', fn: gradeEssay, input: { questionText: '이유는?', studentAnswer: '그래서' } },
];

const problems = [{ kind: 'choice', text: '1+1은?', options: ['1', '2', '3', '4'], answerIndex: 1 }];
const replies: Record<string, string> = {
  generateArena: JSON.stringify(problems),
  aiTutor: '설명이에요.',
  gradeEssay: '{"score": 80, "feedback": "잘했어요."}',
};

function auth(token: Record<string, unknown> = {}) {
  return { uid: 't1', token: { email: 'teacher@school.kr', email_verified: true, ...token } };
}

function run(fn: unknown, data: unknown, who: unknown = auth()): Promise<unknown> {
  return (fn as { run: (req: unknown) => Promise<unknown> }).run({ data, auth: who });
}

function geminiReply(text: string) {
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), { status: 200 });
}

const fetchMock = vi.fn();

beforeEach(() => {
  docs.clear();
  docs.set('users/t1', { role: 'teacher', classroomId: 'C1' });
  docs.set('teacherAllowlist/teacher@school.kr', {});
  docs.set('classrooms/C1', { teacherId: 't1' });
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  // 예전 공용 키가 서버에 남아 있어도 쓰면 안 된다.
  vi.stubEnv('GEMINI_API_KEY', SHARED_KEY);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe.each(callables)('$name 개인 Gemini 키', ({ name, fn, input }) => {
  it('선생님이 보낸 키와 Gemini 3.5 Flash-Lite만 쓴다', async () => {
    fetchMock.mockResolvedValue(geminiReply(replies[name]));
    await run(fn, { ...input, apiKey: ` ${OWN_KEY} ` });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
    expect(init.headers['x-goog-api-key']).toBe(OWN_KEY);
  });

  it('키가 없으면 공용 키로 대신하지 않고 멈춘다', async () => {
    await expect(run(fn, input)).rejects.toMatchObject({ code: 'failed-precondition' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('키 모양이 아니면 Gemini에 보내지 않는다', async () => {
    await expect(run(fn, { ...input, apiKey: 'bad key\nvalue-1234567890' })).rejects.toMatchObject({
      code: 'failed-precondition',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('로그인하지 않으면 막는다', async () => {
    await expect(
      (fn as unknown as { run: (r: unknown) => Promise<unknown> }).run({ data: { ...input, apiKey: OWN_KEY } }),
    ).rejects.toMatchObject({ code: 'unauthenticated' });
  });

  it('학생은 막는다', async () => {
    docs.set('users/t1', { role: 'student', classroomId: 'C1' });
    await expect(run(fn, { ...input, apiKey: OWN_KEY })).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it('등록되지 않은 선생님은 막는다', async () => {
    docs.delete('teacherAllowlist/teacher@school.kr');
    await expect(run(fn, { ...input, apiKey: OWN_KEY })).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it('이메일이 확인되지 않은 계정은 막는다', async () => {
    await expect(run(fn, { ...input, apiKey: OWN_KEY }, auth({ email_verified: false }))).rejects.toMatchObject({
      code: 'permission-denied',
    });
  });

  it('담당 학급이 아니면 막는다', async () => {
    docs.set('classrooms/C1', { teacherId: 'someone-else' });
    await expect(run(fn, { ...input, apiKey: OWN_KEY })).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it.each([
    [400, '{"error":{"details":[{"reason":"API_KEY_INVALID"}]}}', 'failed-precondition'],
    [403, '{}', 'failed-precondition'],
    [429, '{}', 'unavailable'],
    [500, '{}', 'internal'],
  ])('Gemini %i 응답을 알맞은 오류로 바꾸고 키를 드러내지 않는다', async (status, body, code) => {
    fetchMock.mockResolvedValue(new Response(body, { status }));
    const err = (await run(fn, { ...input, apiKey: OWN_KEY }).catch((e) => e)) as Error & { code: string };
    expect(err.code).toBe(code);
    expect(err.message).not.toContain(OWN_KEY);
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(OWN_KEY);
  });
});

it('서버 코드에 공용 Gemini 키 설정이 남아 있지 않다', () => {
  for (const file of readdirSync(__dirname).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))) {
    const source = readFileSync(join(__dirname, file), 'utf8');
    expect(source, file).not.toMatch(/GEMINI_API_KEY|secrets\s*:/);
  }
});

it('선생님의 키를 데이터베이스에 남기지 않는다', async () => {
  fetchMock.mockResolvedValue(geminiReply(replies.generateArena));
  await run(generateArena, { ...arenaInput, apiKey: OWN_KEY });
  expect(JSON.stringify([...docs])).not.toContain(OWN_KEY);
  expect(docs.get('aiUsage/t1')).toMatchObject({ count: 1 });
});
