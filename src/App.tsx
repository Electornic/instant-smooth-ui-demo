import { useStore } from './store'
import Grid from './components/Grid'
import Detail from './components/Detail'
import LatencyToggle from './components/LatencyToggle'
import FpsOverlay from './components/FpsOverlay'
import CommandPalette from './components/CommandPalette'

export default function App() {
  const route = useStore((s) => s.route)

  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '24px 20px 80px' }}>
      <LatencyToggle />
      {route.name === 'grid' ? <Grid /> : <Detail id={route.id} />}
      <FpsOverlay />
      <CommandPalette />
    </div>
  )
}
