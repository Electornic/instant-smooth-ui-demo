import { useEffect, useRef, useState } from 'react'

// rAF 델타로 fps 계산. 마지막 프레임이 16ms 초과면 빨강.
export default function FpsOverlay() {
  const [fps, setFps] = useState(60)
  const [slow, setSlow] = useState(false)
  const last = useRef(performance.now())
  const acc = useRef({ frames: 0, elapsed: 0 })

  useEffect(() => {
    let raf = 0
    const tick = (now: number) => {
      const delta = now - last.current
      last.current = now
      setSlow(delta > 16.7)
      acc.current.frames += 1
      acc.current.elapsed += delta
      if (acc.current.elapsed >= 250) {
        setFps(Math.round((acc.current.frames * 1000) / acc.current.elapsed))
        acc.current.frames = 0
        acc.current.elapsed = 0
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        top: 12,
        right: 12,
        zIndex: 9999,
        padding: '4px 9px',
        borderRadius: 8,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: 12,
        fontWeight: 700,
        color: '#fff',
        background: slow ? '#e5484d' : '#2e7d46',
        pointerEvents: 'none',
      }}
    >
      {fps} fps
    </div>
  )
}
