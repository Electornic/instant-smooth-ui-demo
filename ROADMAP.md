# instant-smooth-ui-demo — 로드맵

> "즉각 반응 + 부드러움(살아있는 UI)" 느낌 **하나만** 증명하는 최소 데모.
> 기능을 넓히지 않는다. 그 느낌을 가장 세게 때리는 인터랙션 3종 + 레이턴시 토글만.
> 원본 스펙: `knowledge-hub-private/frontend/instant-smooth-ui-demo-spec.md`

## 진행 상황 (2026-07-03 구현/검증)

Vite 셋업 → M0~M5 구현 완료, dev 서버(5174)에서 검증:
- **M0** Grid + Card hover/press ✅ · **M1** FpsOverlay ✅ (헤드리스 탭은 rAF 스로틀로 0 표시, 포커스 브라우저에선 60)
- **M2** Grid↔Detail View Transition 모핑 ✅ (VT 지원 확인, 커버 `view-transition-name: cover-{id}` 페어링)
- **M3 ★핵심** optimistic vs naive 대비 검증 완료 — 800ms 지연에서 optimistic은 50ms 내 즉시 ♥ / naive는 800ms 뒤에야 반영. Force fail ON → 낙관적 즉시 ♥ 후 롤백 ♡ + 흔들림 ✅
- **M4** 드래그 재정렬 ✅ — **Motion Reorder → dnd-kit(@dnd-kit/sortable, rectSortingStrategy)로 교체**. Motion Reorder는 1축 전용이라 2D 그리드에서 "순서 점프" 버그 발생 → dnd-kit로 해결. 드래그(8px 활성화)로 정확 삽입·점프 없음, 드래그↔클릭 오인식은 시간 기반 가드(종료 후 250ms)로 차단(자동 만료라 이후 클릭 정상). 리프트=scale 1.03+shadow, 키보드 재정렬 지원
- **M5** ⌘K 팔레트 (퍼지 검색·앨범 이동·shuffle·토글) ✅ · 콘솔 에러/경고 0
- **M6** CPU 4x 스로틀 실측 = 수동 남음. `prefers-reduced-motion` 억제는 반영해둠.

실행: `cd instant-smooth-ui-demo && npm run dev`

## 북극성 (이거 하나만 판다)

같은 액션(좋아요 하트)을 **naive vs optimistic**로 번갈아 눌러, 말로 못 파는 "즉각 반응"을 30초 안에 몸으로 느끼게 한다. 데모의 심장은 **레이턴시 토글**.

## 합격 기준 (측정 가능해야 함 — 전 마일스톤 공통 게이트)

- [ ] 입력 피드백 **<100ms** (press / hover / select)
- [ ] 전환·재정렬 중 **프레임 16ms 유지** (rAF 오버레이 녹색)
- [ ] 레이턴시 토글 ON 시 naive는 확연히 버벅 / optimistic은 즉각 — **차이 명백**
- [ ] 검증은 반드시 **CPU 4x 스로틀 + 중저사양** 기준 (개발기 수치 함정 주의)

## 스택

Vite + React + TS · View Transitions API(native) · Motion(구 Framer Motion) · cmdk · zustand
서버·라우터 라이브러리 없음 (route는 `useState`)

---

## 마일스톤

### M0 — 셋업 & 즉각 피드백 기반
- [ ] Vite + React + TS 초기화
- [ ] `data/albums.ts` — 로컬 12개 `{id, title, artist, cover, liked, order}`, 커버는 로컬 이미지/그라디언트
- [ ] `Grid` + `Card` — hover / press 피드백부터 (즉각 반응의 최소 단위)
- **완료 기준:** hover/press 반응 <100ms 체감

### M1 — 계측 오버레이 (이후 전부 이걸로 측정)
- [ ] `FpsOverlay` — 우상단 고정, rAF 델타 fps, 프레임 >16ms 빨강
- [ ] `performance.mark`로 "클릭 → 첫 페인트" 콘솔 로그
- **완료 기준:** 이후 모든 인터랙션을 수치로 검증 가능

### M2 — Grid → Detail 모핑 (첫 "와")
- [ ] `useViewTransition.ts` — `document.startViewTransition` 래퍼 + 폴백
- [ ] 카드/상세 커버에 동일 `view-transition-name: cover-{id}` (shared element)
- [ ] CSS: `::view-transition-old/new(cover-*)` **300ms `cubic-bezier(.2,.8,.2,1)`**
- **느낌 기준:** 카드가 그 자리에서 자라 상세가 됨, 흰 깜빡임 0

### M3 — 좋아요(낙관적) + 레이턴시 토글 ★핵심 증명★
- [ ] zustand 전역 상태 `{ latencyMs: 0|800, mode: 'optimistic'|'naive', forceFail: boolean }`
- [ ] `lib/fakeApi.ts` — `fakeApi(fn) = new Promise((res, rej) => setTimeout(() => forceFail ? rej() : res(fn()), latencyMs))`
  - 인자는 **작업 fn** 하나. `latencyMs` / `forceFail`은 store에서 읽는다 (호출부에서 delay를 넘기지 않는다)
  - 호출: `await fakeApi(() => commitLike(id))`
- [ ] `LatencyToggle` — 상단 `[⚡Optimistic | 🐌Naive]` + `[0ms | 800ms]` + `[💥 Force fail]`
  - `forceFail` = 롤백을 **결정적으로** 시연하기 위한 토글 (없으면 성공해버려 롤백 시연 불가)
- [ ] 좋아요: 클릭 즉시 `liked` 토글 → 하트 pop → `await fakeApi(...)` → 실패 시 롤백 + 흔들림
  - naive: `await fakeApi()` 후 setState → UI가 latencyMs만큼 멈춤
  - optimistic: setState 즉시 → fakeApi() 백그라운드 → 실패 시 롤백
  - 실패 처리: optimistic = 롤백 + 흔들림 / naive = setState 스킵 + 흔들림 (롤백 대상 없음)
- **완료 기준:** 같은 하트를 두 모드로 눌렀을 때 차이가 누가 봐도 명백 + Force fail ON에서 optimistic 롤백/흔들림이 확실히 보임

### M4 — 드래그 재정렬
- [ ] Motion `<Reorder.Group>` / `<Reorder.Item>` + layout 애니메이션
- [ ] spring `{ type:'spring', stiffness:500, damping:40 }` (스냅감)
- **느낌 기준:** 잡으면 scale 1.03 + shadow로 살짝 뜨고, 이웃이 부드럽게 비켜나고, 놓으면 정착

### M5 — ⌘K 팔레트
- [ ] cmdk, 퍼지 검색
- [ ] 명령: 앨범 이동 / "toggle latency" / "shuffle"
- [ ] 이동 시 M2와 동일한 View Transition 사용

### M6 — 검증 & 폴백
- [ ] CPU 4x 스로틀 + 중저사양에서 합격 기준 전부 재확인
- [ ] VT 미지원 폴백 확인

---

## 파일 구조 (목표)

```
src/
  data/albums.ts
  lib/fakeApi.ts            # 지연 시뮬 + 토글 상태
  lib/useViewTransition.ts  # startViewTransition 래퍼(폴백)
  components/
    Grid.tsx / Card.tsx
    Detail.tsx
    CommandPalette.tsx
    LatencyToggle.tsx
    FpsOverlay.tsx
  App.tsx                   # route는 useState
```

---

## 미리 막을 함정

- **VT 미지원**(Firefox cross-doc 등) → `if(!document.startViewTransition) 그냥 setState` 폴백 필수 (same-doc은 2025.10 Baseline이나 방어)
- **이미지 로딩이 전환 버벅** → 커버 preload / `decoding=async`
- **layout 애니메이션 + VT 충돌** → 재정렬=Motion, 화면전환=VT로 역할 분리
- **spring 너무 통통** → damping 높여 절제 (차분한 톤 유지)
