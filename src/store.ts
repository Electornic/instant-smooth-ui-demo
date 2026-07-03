import { create } from 'zustand'
import { albums as seed, type Album } from './data/albums'
import { fakeApi } from './lib/fakeApi'

type Route = { name: 'grid' } | { name: 'detail'; id: string }

interface State {
  albums: Album[]
  latencyMs: 0 | 800
  mode: 'optimistic' | 'naive'
  forceFail: boolean
  route: Route

  setLatency: (ms: 0 | 800) => void
  setMode: (mode: 'optimistic' | 'naive') => void
  toggleForceFail: () => void

  navigate: (route: Route) => void
  setAlbums: (albums: Album[]) => void
  shuffle: () => void

  // 성공 시 resolve, 실패 시 reject. 낙관 모드는 내부에서 롤백까지 처리한 뒤 reject.
  // 호출부(Card)는 reject를 받아 흔들림 피드백만 준다.
  toggleLike: (id: string) => Promise<void>
}

const flip = (albums: Album[], id: string): Album[] =>
  albums.map((a) => (a.id === id ? { ...a, liked: !a.liked } : a))

export const useStore = create<State>((set, get) => ({
  albums: seed,
  latencyMs: 0,
  mode: 'optimistic',
  forceFail: false,
  route: { name: 'grid' },

  setLatency: (latencyMs) => set({ latencyMs }),
  setMode: (mode) => set({ mode }),
  toggleForceFail: () => set((s) => ({ forceFail: !s.forceFail })),

  navigate: (route) => set({ route }),
  setAlbums: (albums) => set({ albums }),
  shuffle: () =>
    set((s) => ({
      albums: [...s.albums]
        .map((a) => ({ a, r: Math.random() }))
        .sort((x, y) => x.r - y.r)
        .map(({ a }) => a),
    })),

  toggleLike: async (id) => {
    const { mode } = get()

    if (mode === 'optimistic') {
      // 즉시 반영 → 배경에서 확인 → 실패 시 롤백
      set((s) => ({ albums: flip(s.albums, id) }))
      try {
        await fakeApi(() => true)
      } catch (err) {
        set((s) => ({ albums: flip(s.albums, id) })) // 롤백
        throw err
      }
    } else {
      // naive: 확인 끝날 때까지 UI 멈춤 → 성공해야 반영. 실패면 setState 스킵(롤백 대상 없음).
      await fakeApi(() => true)
      set((s) => ({ albums: flip(s.albums, id) }))
    }
  },
}))
