import { NumberDisplay } from './components/NumberDisplay'
import { Scene } from './components/Scene'
import { useKeyboardInput } from './hooks/useKeyboardInput'

export function App() {
  useKeyboardInput()

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-white">
      <NumberDisplay />
      <Scene />
    </main>
  )
}

export default App
