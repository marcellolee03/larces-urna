import { CandidatePanel } from './components/CandidatePanel'
import { Scene } from './components/Scene'
import { useKeyboardInput } from './hooks/useKeyboardInput'

export function App() {
  useKeyboardInput()

  return (
    <main className="grid h-dvh grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-white lg:grid-cols-[minmax(19rem,26rem)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
      <CandidatePanel />
      <div className="relative min-h-0 min-w-0">
        <Scene />
      </div>
    </main>
  )
}

export default App
