import { useStore } from '../store'

const seg: React.CSSProperties = {
  all: 'unset',
  cursor: 'pointer',
  padding: '6px 12px',
  fontSize: 13,
  borderRadius: 8,
  color: 'var(--muted)',
}
const active: React.CSSProperties = { background: 'var(--panel)', color: 'var(--text)' }

export default function LatencyToggle() {
  const { mode, latencyMs, forceFail, setMode, setLatency, toggleForceFail } = useStore()

  return (
    <div
      style={{
        display: 'flex',
        gap: 10,
        alignItems: 'center',
        flexWrap: 'wrap',
        padding: 6,
        marginBottom: 22,
        border: '1px solid #262a36',
        borderRadius: 12,
      }}
    >
      <div style={{ display: 'flex', gap: 2 }}>
        <button style={{ ...seg, ...(mode === 'optimistic' ? active : {}) }} onClick={() => setMode('optimistic')}>
          ⚡ Optimistic
        </button>
        <button style={{ ...seg, ...(mode === 'naive' ? active : {}) }} onClick={() => setMode('naive')}>
          🐌 Naive
        </button>
      </div>
      <div style={{ width: 1, height: 20, background: '#262a36' }} />
      <div style={{ display: 'flex', gap: 2 }}>
        <button style={{ ...seg, ...(latencyMs === 0 ? active : {}) }} onClick={() => setLatency(0)}>
          0ms
        </button>
        <button style={{ ...seg, ...(latencyMs === 800 ? active : {}) }} onClick={() => setLatency(800)}>
          800ms
        </button>
      </div>
      <div style={{ width: 1, height: 20, background: '#262a36' }} />
      <button style={{ ...seg, ...(forceFail ? { ...active, color: 'var(--accent)' } : {}) }} onClick={toggleForceFail}>
        💥 Force fail {forceFail ? 'ON' : 'OFF'}
      </button>
      <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--muted)', paddingRight: 6 }}>
        ⌘K / Ctrl+K
      </span>
    </div>
  )
}
