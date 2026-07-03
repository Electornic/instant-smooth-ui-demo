import { useStore } from '../store'
import { startViewTransition } from '../lib/useViewTransition'

export default function Detail({ id }: { id: string }) {
  const album = useStore((s) => s.albums.find((a) => a.id === id))
  const navigate = useStore((s) => s.navigate)

  if (!album) return null

  const back = () => startViewTransition(() => navigate({ name: 'grid' }))

  return (
    <div>
      <button
        onClick={back}
        style={{
          all: 'unset',
          cursor: 'pointer',
          color: 'var(--muted)',
          fontSize: 14,
          marginBottom: 18,
        }}
      >
        ← Back
      </button>
      <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div
          style={{
            width: 'min(420px, 100%)',
            aspectRatio: '1 / 1',
            borderRadius: 24,
            background: album.gradient,
            viewTransitionName: `cover-${album.id}`,
            boxShadow: '0 20px 60px rgba(0,0,0,.5)',
          }}
        />
        <div style={{ flex: 1, minWidth: 220 }}>
          <h1 style={{ fontSize: 34, margin: '4px 0 6px' }}>{album.title}</h1>
          <div style={{ fontSize: 16, color: 'var(--muted)', marginBottom: 20 }}>
            {album.artist}
          </div>
          <div style={{ fontSize: 15, color: album.liked ? 'var(--accent)' : 'var(--muted)' }}>
            {album.liked ? '♥ 좋아요 표시됨' : '♡ 아직 좋아요 안 함'}
          </div>
        </div>
      </div>
    </div>
  )
}
