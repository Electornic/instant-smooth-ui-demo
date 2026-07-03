import { useRef, type MutableRefObject } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  rectSortingStrategy,
  arrayMove,
  useSortable,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import type { Album } from '../data/albums'
import { useStore } from '../store'
import Card from './Card'
import { startViewTransition } from '../lib/useViewTransition'

// dnd-kit 기반 2D 그리드 재정렬. Motion Reorder(1축 전용)의 "순서 점프" 문제를 해결.
function SortableCard({
  album,
  dragEndAt,
}: {
  album: Album
  dragEndAt: MutableRefObject<number>
}) {
  const navigate = useStore((s) => s.navigate)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: album.id,
  })

  const style: React.CSSProperties = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)${isDragging ? ' scale(1.03)' : ''}`
      : undefined,
    transition,
    zIndex: isDragging ? 5 : undefined,
    boxShadow: isDragging ? '0 14px 40px rgba(0,0,0,.5)' : undefined,
    borderRadius: 16,
    cursor: isDragging ? 'grabbing' : 'grab',
    touchAction: 'none',
  }

  const onClick = () => {
    // 드래그 직후(250ms 내) 발생한 클릭이면 상세 이동 무시. 시간 기반이라 저절로 만료 →
    // 이후의 별개 클릭은 정상 이동한다. (드래그 뒤 네이티브 click 발생 여부와 무관)
    if (performance.now() - dragEndAt.current < 250) return
    startViewTransition(() => navigate({ name: 'detail', id: album.id }))
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} onClick={onClick}>
      <Card album={album} />
    </div>
  )
}

export default function Grid() {
  const albums = useStore((s) => s.albums)
  const setAlbums = useStore((s) => s.setAlbums)
  const dragEndAt = useRef(-Infinity)

  const sensors = useSensors(
    // 8px 이상 움직여야 드래그 시작 → 그 아래는 클릭(상세 이동)으로 처리
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const onDragEnd = (e: DragEndEvent) => {
    dragEndAt.current = performance.now()
    const { active, over } = e
    if (over && active.id !== over.id) {
      const oldIndex = albums.findIndex((a) => a.id === active.id)
      const newIndex = albums.findIndex((a) => a.id === over.id)
      setAlbums(arrayMove(albums, oldIndex, newIndex))
    }
  }

  return (
    <>
      <h1 style={{ fontSize: 22, margin: '8px 2px 18px' }}>Albums</h1>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={albums.map((a) => a.id)} strategy={rectSortingStrategy}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: 18,
            }}
          >
            {albums.map((album) => (
              <SortableCard key={album.id} album={album} dragEndAt={dragEndAt} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </>
  )
}
