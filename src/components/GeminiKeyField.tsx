import { useState } from 'react';
import { isPublicPc, saveGeminiKey, setPublicPc } from '../lib/geminiKey';

/** 선생님 본인의 Gemini API 키 입력칸. 키는 이 브라우저에만 저장한다. */
export default function GeminiKeyField({
  uid,
  value,
  onChange,
}: {
  uid: string;
  value: string;
  onChange: (key: string) => void;
}) {
  const [publicPc, setPublicPcState] = useState(isPublicPc);

  const change = (next: string) => {
    onChange(next);
    saveGeminiKey(uid, next);
  };

  return (
    <fieldset className="my-3">
      <legend className="font-bold">AI 만들기 설정</legend>
      <label htmlFor="gemini-key">내 Gemini API 키</label>
      <input
        id="gemini-key"
        type="password"
        autoComplete="off"
        spellCheck={false}
        aria-describedby="gemini-key-help"
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      <p id="gemini-key-help" className="text-sm mt-1">
        {value.trim() ? '' : '키를 넣으면 AI로 초안을 만들 수 있어요. '}
        사용량은 이 키의 주인에게 계산돼요. 키는 이 브라우저에만 저장하고, 문제를 만들 때만 서버를 거쳐 Gemini로 보내요.{' '}
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="underline">
          키 만들러 가기
        </a>
      </p>
      <label className="flex items-center gap-2 my-2">
        <input
          type="checkbox"
          checked={publicPc}
          onChange={(e) => {
            setPublicPc(uid, e.target.checked);
            setPublicPcState(e.target.checked);
          }}
        />
        공용 PC예요 (창을 닫거나 로그아웃하면 키 삭제)
      </label>
      {value && (
        <button type="button" onClick={() => change('')}>
          키 지우기
        </button>
      )}
    </fieldset>
  );
}
