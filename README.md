# instant-smooth-ui-demo

"즉각 반응 + 부드러움(살아있는 UI)" 느낌 **하나만** 증명하는 최소 데모.
기능을 넓히지 않고, 그 느낌을 가장 세게 때리는 인터랙션만 담았다.

> **데모의 심장 = 레이턴시 토글.** 같은 좋아요 하트를 `⚡Optimistic` / `🐌Naive` × `0ms` / `800ms`로
> 번갈아 눌러보면, 말로는 못 파는 "즉각 반응"의 차이가 몸으로 느껴진다.

## 실행

```bash
npm install
npm run dev        # http://localhost:5174
```

```bash
npm run build      # 타입체크(tsc -b) + 프로덕션 번들
npm run preview    # 빌드 결과 미리보기
```

Node 18+ 필요. 상단 우측의 fps 오버레이는 프레임이 16ms를 넘으면 빨강으로 바뀐다.

## 무엇을 보나

| 인터랙션 | 기법 | 느낌 |
|---|---|---|
| **Grid → Detail 모핑** | View Transitions API (`view-transition-name: cover-{id}`) | 카드가 그 자리에서 자라 상세가 됨, 흰 깜빡임 0 |
| **좋아요 (낙관적)** | 즉시 토글 → `fakeApi` → 실패 시 롤백 + 흔들림 | 지연 800ms여도 하트는 즉시 반응 |
| **드래그 재정렬** | dnd-kit sortable (`rectSortingStrategy`) | 잡으면 살짝 뜨고, 이웃이 부드럽게 비켜남 |
| **⌘K 팔레트** | cmdk 퍼지 검색 | 앨범 이동 · shuffle · 토글 명령 |

### 레이턴시 토글 (핵심)

- **Optimistic** — 클릭 즉시 UI 반영 → 백그라운드로 확인 → 실패 시 롤백
- **Naive** — 확인이 끝날 때까지 UI가 멈춤 (`latencyMs`만큼 무반응)
- **💥 Force fail** — 실패 경로를 결정적으로 시연 (낙관적 롤백 + 흔들림 확인용)

## 스택

Vite · React 18 · TypeScript · [Motion](https://motion.dev)(하트/press 모션) · [dnd-kit](https://dndkit.com)(그리드 드래그 재정렬) · [cmdk](https://cmdk.paco.me)(⌘K) · [zustand](https://zustand.docs.pmnd.rs)(전역 상태)

라우터·서버 라이브러리 없음 — 라우팅은 `useState` 수준의 `route` 상태로만 처리한다.

## 구조

```
src/
  data/albums.ts            # 로컬 12개 (커버는 CSS 그라디언트)
  store.ts                  # zustand: 앨범 · latency/mode/forceFail · route · toggleLike
  lib/fakeApi.ts            # 지연 시뮬 (latencyMs / forceFail을 store에서 읽음)
  lib/useViewTransition.ts  # startViewTransition 래퍼 + 폴백
  components/
    Grid.tsx / Card.tsx     # dnd-kit 재정렬 + hover/press + 좋아요
    Detail.tsx              # 커버 모핑 대상 + 상세
    CommandPalette.tsx      # ⌘K
    LatencyToggle.tsx       # 상단 토글 바
    FpsOverlay.tsx          # rAF 델타 fps
```

## 구현 노트 / 함정

- **드래그 재정렬은 dnd-kit** — Motion `Reorder`는 1축 전용이라 2D 그리드에서 순서가 점프한다. 그리드는 dnd-kit `rectSortingStrategy`.
- **드래그↔클릭 오인식** — draggable 카드가 클릭(상세 이동)도 받으므로, 드래그 종료 후 250ms 시간 기반 가드로 클릭 오발동을 차단(자동 만료라 이후 클릭은 정상). PointerSensor `activationConstraint: { distance: 8 }`로 탭/드래그를 가른다.
- **View Transition 폴백** — `document.startViewTransition` 미지원 시 콜백만 즉시 실행.
- **접근성** — `prefers-reduced-motion: reduce`에서 전환 애니메이션 억제.
- **검증은 CPU 4x 스로틀 기준** — 개발기 수치는 함정. 로드맵 M6 참고.

전체 로드맵과 진행 상황: [ROADMAP.md](./ROADMAP.md)
