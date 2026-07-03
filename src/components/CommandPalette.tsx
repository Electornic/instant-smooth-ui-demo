import { useEffect, useState } from 'react'
import { Command } from 'cmdk'
import { useStore } from '../store'
import { startViewTransition } from '../lib/useViewTransition'

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const albums = useStore((s) => s.albums)
  const navigate = useStore((s) => s.navigate)
  const shuffle = useStore((s) => s.shuffle)
  const setLatency = useStore((s) => s.setLatency)
  const setMode = useStore((s) => s.setMode)
  const toggleForceFail = useStore((s) => s.toggleForceFail)
  const latencyMs = useStore((s) => s.latencyMs)
  const mode = useStore((s) => s.mode)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const run = (fn: () => void) => {
    setOpen(false)
    fn()
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        display: open ? 'grid' : 'none',
        placeItems: 'start center',
        paddingTop: '12vh',
        background: 'rgba(0,0,0,.5)',
      }}
    >
      <div
        style={{
          width: 'min(520px, 92vw)',
          background: 'var(--panel)',
          border: '1px solid #2a2f3d',
          borderRadius: 14,
          overflow: 'hidden',
          boxShadow: '0 30px 80px rgba(0,0,0,.6)',
        }}
      >
        <Command.Input
          autoFocus
          placeholder="이동할 앨범 또는 명령 검색…"
          style={{
            width: '100%',
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: 'var(--text)',
            fontSize: 15,
            padding: '14px 16px',
            borderBottom: '1px solid #2a2f3d',
          }}
        />
        <Command.List style={{ maxHeight: 320, overflow: 'auto', padding: 6 }}>
          <Command.Empty style={{ padding: 14, color: 'var(--muted)', fontSize: 13 }}>
            결과 없음
          </Command.Empty>

          <Command.Group heading="명령" style={groupStyle}>
            <Item onSelect={() => run(() => setLatency(latencyMs === 0 ? 800 : 0))}>
              지연 토글 (현재 {latencyMs}ms)
            </Item>
            <Item onSelect={() => run(() => setMode(mode === 'optimistic' ? 'naive' : 'optimistic'))}>
              모드 토글 (현재 {mode})
            </Item>
            <Item onSelect={() => run(toggleForceFail)}>강제 실패 토글</Item>
            <Item onSelect={() => run(shuffle)}>Shuffle</Item>
          </Command.Group>

          <Command.Group heading="앨범 이동" style={groupStyle}>
            {albums.map((a) => (
              <Item
                key={a.id}
                onSelect={() => run(() => startViewTransition(() => navigate({ name: 'detail', id: a.id })))}
              >
                {a.title} — {a.artist}
              </Item>
            ))}
          </Command.Group>
        </Command.List>
      </div>
    </Command.Dialog>
  )
}

const groupStyle: React.CSSProperties = { fontSize: 11, color: 'var(--muted)', padding: '6px 8px' }

function Item({ children, onSelect }: { children: React.ReactNode; onSelect: () => void }) {
  return (
    <Command.Item
      onSelect={onSelect}
      style={{
        padding: '10px 12px',
        borderRadius: 8,
        fontSize: 14,
        color: 'var(--text)',
        cursor: 'pointer',
      }}
    >
      {children}
    </Command.Item>
  )
}
