# Battle Study Ground 발전 계획 (2026-10-19)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 현재 작동하는 1:1 퀴즈 대결 앱을 프로덕션 레벨로 끌어올린다. 안정성·접근성·성능을 개선하고, 사용자 경험을 강화하며, 기술적 부채를 해결한다.

**Architecture:** 현재 Vite + React + Firebase 구조를 유지하면서 점진적으로 개선한다. 대규모 리팩토링보다는 기존 코드 위에 기능을 추가하거나 교체하는 방식을 택한다.

**Tech Stack:** 현재 스택 유지 + 필요 시 추가 의존성 (각 Task에서 명시)

**Spec:** `docs/superpowers/specs/2026-09-23-battle-study-ground-design.md` (기존) + 각 Task별 세부 스펙

## Global Constraints

- 금지어 사용 금지: BattleStudyGround, 배틀필드, 전투
- 대체어 고정: 아레나, 대결, 문제 라운드
- Cloud Functions는 필요한 경우에만 추가
- 매 작업 TDD 순서 준수 (가능한 경우)
- 접근성 WCAG AA 준수 목표
- 기존 기능 중단 없이 점진적 배포

---

## 선택된 개선 항목

1. **오프라인/네트워크 안정성** - 1순위
2. **접근성(A11y) 개선** - 1순위
3. **모바일 최적화** - 1순위
4. **성능 최적화** - 1순위
6. **선생님 대시보드 강화** - UX 개선
8. **게이미피케이션 확장** - UX 개선
9. **Firebase Cloud Functions 개선** - 기술 개선
10. **보안 강화** - 기술 개선
11. **테스트 강화** - 기술 개선
13. **다국어 지원** - 확장
15. **AI 기능 확장** - 확장

---

# Phase 1: 안정성 & 접근성 (1~2개월)

## Task 1: 오프라인/네트워크 안정성 개선

**Files:**
- Modify: `src/App.tsx`, `src/hooks/useArenas.ts`, `src/hooks/useMatch.ts`, `src/hooks/useRoom.ts`, `src/hooks/useProfile.ts`
- Create: `src/hooks/useOnlineStatus.ts`, `src/components/OfflineBanner.tsx`, `src/lib/retry.ts`
- Test: `src/hooks/useOnlineStatus.test.ts`, `src/lib/retry.test.ts`

**Goal:** Firestore 연결 끊김 감지, 재시도 유틸, 오프라인 배너 표시

**Interfaces:**
- `useOnlineStatus()` → `{ isOnline, lastSeen }`
- `retry(fn, options)` → 재시도 래퍼
- `OfflineBanner` → 네트워크 상태 표시

### 구현 단계

- [x] **Step 1: 네트워크 상태 감지 훅** — `src/hooks/useOnlineStatus.ts`
- [x] **Step 2: 재시도 유틸리티** — `src/lib/retry.ts`
- [x] **Step 3: 오프라인 배너** — `src/components/OfflineBanner.tsx`
- [x] **Step 4: 테스트 작성** — `useOnlineStatus.test.ts`, `retry.test.ts`
- [x] **Step 5: App.tsx에 배너 연결**

---

## Task 2: 접근성(A11y) 개선 - 스크린 리더 & 키보드 지원

**Files:**
- Modify: `src/App.tsx`, `src/pages/LoginScreen.tsx`, `src/components/Modal.tsx`
- Create: `src/lib/a11y.ts`, `src/components/SkipLink.tsx`
- Test: `src/lib/a11y.test.ts`

**Goal:** WCAG AA 수준의 접근성 보장 (스크린 리더, 키보드 네비게이션, 포커스 트랩)

**Interfaces:**
- `announceToScreenReader(message, priority)` → ARIA 라이브 리전 announce
- `trapFocus(container)` → 모달 포커스 트랩
- `getContrastRatio(fg, bg)` → 색상 대비 계산
- `SkipLink` → "본문으로 건너뛰기" 링크

### 구현 단계

- [x] **Step 1: 접근성 유틸리티** — `src/lib/a11y.ts`
- [x] **Step 2: SkipLink 컴포넌트** — `src/components/SkipLink.tsx`
- [x] **Step 3: Modal에 포커스 트랩 + aria 연결**
- [x] **Step 4: App/화면에 main 랜드마크 + SkipLink 연결**
- [x] **Step 5: 테스트 작성** — `src/lib/a11y.test.ts`

---

## Task 3: 모바일 최적화 & PWA 지원

**Files:**
- Create: `public/manifest.json`, `public/sw.js`, `public/icon.svg`, `src/hooks/useInstallPrompt.ts`
- Modify: `index.html`, `src/index.css`
- Test: `src/hooks/useInstallPrompt.test.ts`

**Goal:** PWA 설치 지원, 터치 영역 최소 44px, 모바일 반응형 보강

**Interfaces:**
- `useInstallPrompt()` → `{ canInstall, install, isInstalled }`
- `manifest.json` → PWA 메타데이터

### 구현 단계

- [x] **Step 1: PWA 매니페스트** — `public/manifest.json`
- [x] **Step 2: Service Worker (정적 자원 캐시, 네트워크 우선)** — `public/sw.js`
- [x] **Step 3: 설치 프롬프트 훅** — `src/hooks/useInstallPrompt.ts`
- [x] **Step 4: 터치 최소 크기 CSS** — `src/index.css`
- [x] **Step 5: index.html PWA 링크 + SW 등록**
- [x] **Step 6: 테스트 작성** — `useInstallPrompt.test.ts`

---

## Task 4: 성능 최적화

**Files:**
- Create: `src/components/VirtualList.tsx`, `src/hooks/useLazyImage.ts`
- Modify: `src/components/ArenaCard.tsx` (React.memo)
- Test: `src/components/VirtualList.test.tsx`

**Goal:** 가상 스크롤, 이미지 지연 로딩, 불필요 리렌더링 방지

**Interfaces:**
- `VirtualList<T>` → 대량 목록 가상화
- `useLazyImage()` → IntersectionObserver 기반 표시 감지

### 구현 단계

- [x] **Step 1: 가상 스크롤** — `src/components/VirtualList.tsx`
- [x] **Step 2: 지연 로딩 훅** — `src/hooks/useLazyImage.ts`
- [x] **Step 3: ArenaCard React.memo 적용**
- [x] **Step 4: 테스트 작성** — `src/components/VirtualList.test.tsx`

---

# Phase 2: 사용자 경험 개선 (2~3개월)

## Task 5: 선생님 대시보드 강화

**Files:**
- Create: `src/lib/reportGenerator.ts`, `src/components/StudentReport.tsx`, `src/components/CoverageChart.tsx`
- Modify: `src/pages/TeacherHome.tsx`
- Test: `src/lib/reportGenerator.test.ts`

**Goal:** 학생별 학습 분석, 교육과정 달성도 시각화

### 구현 단계

- [x] **Step 1: 리포트 생성 로직** — `src/lib/reportGenerator.ts`
- [x] **Step 2: 커버리지 차트** — `src/components/CoverageChart.tsx`
- [x] **Step 3: 학생 리포트 컴포넌트** — `src/components/StudentReport.tsx`
- [x] **Step 4: TeacherHome '분석' 탭에 연결**
- [x] **Step 5: 테스트 작성** — `src/lib/reportGenerator.test.ts`

---

## Task 6: 게이미피케이션 확장

**Files:**
- Create: `src/lib/achievements.ts`, `src/lib/dailyMissions.ts`, `src/components/AchievementBadge.tsx`
- Modify: `src/pages/StudentHome.tsx`
- Test: `src/lib/achievements.test.ts`, `src/lib/dailyMissions.test.ts`

**Goal:** 업적/배지 시스템, 데일리 미션

### 구현 단계

- [x] **Step 1: 업적 정의 + 판정** — `src/lib/achievements.ts`
- [x] **Step 2: 데일리 미션** — `src/lib/dailyMissions.ts`
- [x] **Step 3: 배지 컴포넌트** — `src/components/AchievementBadge.tsx`
- [x] **Step 4: StudentHome '업적' 탭 추가**
- [x] **Step 5: 테스트 작성**

---

# Phase 3: 기술적 개선 (3~6개월)

## Task 7: Firebase Cloud Functions 개선

**Files:**
- Create: `functions/src/admin.ts`, `functions/src/triggers.ts`, `functions/src/scheduled.ts`
- Modify: `functions/src/index.ts`

**Goal:** 학생 가입 환영 알림, 주간 리포트, 오래된 방 정리 예약 작업

### 구현 단계

- [x] **Step 1: admin 초기화 모듈 정리** — `functions/src/admin.ts`
- [x] **Step 2: 가입 트리거** — `functions/src/triggers.ts`
- [x] **Step 3: 예약 작업 (주간 리포트, 방 정리)** — `functions/src/scheduled.ts`
- [x] **Step 4: index.ts 내보내기**
- [x] **Step 5: functions 빌드 확인**

---

## Task 8: 보안 강화

**Files:**
- Create: `functions/src/rateLimit.ts`, `functions/src/auditLog.ts`, `src/lib/cheatDetection.ts`
- Modify: `functions/src/battle.ts`
- Test: `src/lib/cheatDetection.test.ts`, `functions/src/rateLimit.test.ts`

**Goal:** 호출 제한, 감사 로그, 이상 응답 감지

### 구현 단계

- [x] **Step 1: Rate limiter** — `functions/src/rateLimit.ts`
- [x] **Step 2: 감사 로그** — `functions/src/auditLog.ts`
- [x] **Step 3: 이상 응답 감지** — `src/lib/cheatDetection.ts`
- [x] **Step 4: 대결 관련 콜러블에 rate limit 적용**
- [x] **Step 5: 테스트 작성**

---

## Task 9: 테스트 강화

**Files:**
- Create: `playwright.config.ts`, `e2e/smoke.spec.ts`
- Modify: `package.json`

**Goal:** Playwright 기반 E2E 스모크 테스트 추가 (`npm run test:e2e`)

**Note:** Google OAuth는 E2E에서 직접 자동화할 수 없으므로, 로그인 화면 렌더링과 주요 화면 진입 가능 여부를 확인하는 스모크 테스트로 시작한다.

### 구현 단계

- [x] **Step 1: Playwright 설정** — `playwright.config.ts`
- [x] **Step 2: 스모크 테스트** — `e2e/smoke.spec.ts`
- [x] **Step 3: package.json 스크립트 추가**

---

## Task 10: 다국어 지원 (i18n)

**Files:**
- Create: `src/i18n/index.ts`, `src/hooks/useTranslation.ts`, `src/i18n/ko.json`, `src/i18n/en.json`, `src/i18n/zh.json`, `src/i18n/ja.json`
- Modify: `src/pages/LoginScreen.tsx`, `src/pages/RoleSelect.tsx`
- Test: `src/hooks/useTranslation.test.ts`

**Goal:** 한국어/영어/중국어/일본어 문자열 테이블 + 언어 전환 기반 마련

### 구현 단계

- [x] **Step 1: 번역 사전 4개 언어** — `src/i18n/*.json`
- [x] **Step 2: 번역 훅** — `src/hooks/useTranslation.ts`
- [x] **Step 3: 로그인/역할 선택 화면에 적용**
- [x] **Step 4: 테스트 작성**

---

## Task 11: AI 기능 확장

**Files:**
- Create: `functions/src/aiTutor.ts`, `functions/src/autoGrading.ts`, `functions/src/learningAnalytics.ts`
- Modify: `functions/src/index.ts`

**Goal:** AI 튜터 설명, 서술형 채점, 학습 패턴 분석 콜러블 추가 (Gemini 키 없으면 안전하게 실패)

### 구현 단계

- [x] **Step 1: AI 튜터 콜러블** — `functions/src/aiTutor.ts`
- [x] **Step 2: 서술형 채점 콜러블** — `functions/src/autoGrading.ts`
- [x] **Step 3: 학습 패턴 분석 콜러블** — `functions/src/learningAnalytics.ts`
- [x] **Step 4: index.ts 내보내기 + 빌드 확인**

---

# 실행 타임라인

## Phase 1 (1~2개월): 안정성 & 접근성
- Week 1-2: Task 1 (오프라인 안정성)
- Week 3-4: Task 2 (접근성 개선)
- Week 5-6: Task 3 (모바일 최적화)
- Week 7-8: Task 4 (성능 최적화)

## Phase 2 (2~3개월): 사용자 경험
- Week 9-10: Task 5 (선생님 대시보드)
- Week 11-12: Task 6 (게이미피케이션)

## Phase 3 (3~6개월): 기술 개선 & 확장
- Week 13-14: Task 7 (Cloud Functions)
- Week 15-16: Task 8 (보안 강화)
- Week 17-18: Task 9 (E2E 테스트)
- Week 19-20: Task 10 (다국어 지원)
- Week 21-24: Task 11 (AI 기능 확장)

---

# 성공 지표

## Phase 1 완료 기준
- 오프라인 상태에서 에러 없이 대기 + 재연결 감지
- 스크린 리더로 주요 기능 사용 가능 (스킵 링크, 포커스 트랩, 라이브 리전)
- 모바일에서 PWA 설치 가능
- 불필요 리렌더링 감소 (React.memo, 가상 스크롤)

## Phase 2 완료 기준
- 학생별 학습 리포트 생성
- 교육과정 커버리지 시각화
- 업적/데일리 미션 동작

## Phase 3 완료 기준
- E2E 스모크 테스트 통과
- 4개 언어 문자열 테이블
- AI 튜터/자동 채점/학습 분석 콜러블 배포 가능
- Rate limit + 감사 로그 적용

---

# 참고 사항

- 각 Task는 독립적으로 진행 가능
- 기존 기능 중단 없이 점진적 배포
- 실제 구현 시 사용자 피드백을 받아 우선순위 조정

---

# 구현 결과 (2026-10-19)

- 11개 Task 모두 구현 완료. 단위 테스트 327개 + E2E 3개 통과, `tsc`·`vite build`·functions 빌드 통과
- 신규 모듈: `useOnlineStatus`, `retry`, `OfflineBanner`, `a11y`, `SkipLink`, `VirtualList`, `useLazyImage`, `useInstallPrompt`, `reportGenerator`, `achievements`, `dailyMissions`, `rateLimit`, `auditLog`, `cheatDetection`, `useTranslation`, `aiTutor`, `autoGrading`, `learningAnalytics`
- PWA: `manifest.json`, `sw.js`, `icon.svg`, SW 등록(프로덕션 빌드에서만)
- E2E: Playwright 스모크 테스트 (`e2e/smoke.spec.ts`), 첫 실행 시 `npx playwright install chromium` 필요
- 번들: `react-vendor` / `firebase-vendor` 분리로 메인 청크 839kB → 275kB
- 주의: 함수 Rate limit은 인메모리(인스턴스별) 방식이라 강한 보장은 아님. 필요 시 Firestore 기반으로 승격 검토.
