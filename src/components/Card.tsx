import { motion, useAnimationControls } from 'motion/react'
import type { Album } from '../data/albums'
import { useStore } from '../store'

// 프레젠테이셔널 카드. 클릭(상세 이동)과 드래그는 상위 SortableCard 래퍼가 담당한다.
// 여기선 hover/press 피드백 + 좋아요 하트(pop/흔들림)만 처리.
export default function Card({ album }: { album: Album }) {
  const toggleLike = useStore((s) => s.toggleLike)
  const heart = useAnimationControls()

  const onLike = async (e: React.MouseEvent) => {
    e.stopPropagation() // 하트 클릭이 카드 클릭(상세 이동)으로 번지지 않게
    heart.start({ scale: [1, 1.4, 1] }, { duration: 0.28, ease: [0.2, 0.8, 0.2, 1] })
    try {
      await toggleLike(album.id)
    } catch {
      heart.start({ x: [0, -7, 7, -5, 5, 0] }, { duration: 0.35 })
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      style={{ width: '100%' }}
    >
      <div style={{ position: 'relative' }}>
        <div
          style={{
            aspectRatio: '1 / 1',
            borderRadius: 16,
            background: album.gradient,
            viewTransitionName: `cover-${album.id}`,
            boxShadow: '0 6px 20px rgba(0,0,0,.35)',
          }}
        />
        <motion.span
          onClick={onLike}
          onPointerDown={(e) => e.stopPropagation()} // 하트에서 드래그 시작 방지
          animate={heart}
          role="button"
          aria-label={album.liked ? '좋아요 취소' : '좋아요'}
          style={{
            position: 'absolute',
            right: 10,
            bottom: 10,
            display: 'grid',
            placeItems: 'center',
            width: 34,
            height: 34,
            borderRadius: 999,
            background: 'rgba(0,0,0,.45)',
            backdropFilter: 'blur(6px)',
            fontSize: 17,
            lineHeight: 1,
            color: album.liked ? 'var(--accent)' : '#fff',
            cursor: 'pointer',
          }}
        >
          {album.liked ? '♥' : '♡'}
        </motion.span>
      </div>
      <div style={{ padding: '10px 2px 0', pointerEvents: 'none' }}>
        <div style={{ fontSize: 14, fontWeight: 600 }}>{album.title}</div>
        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{album.artist}</div>
      </div>
    </motion.div>
  )
}
