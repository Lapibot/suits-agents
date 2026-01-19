import { useEffect } from 'react'
import { Header } from './components/Header'
import { Dashboard } from './components/Dashboard'
import { useStore } from './store/useStore'

function App() {
  const { initialize } = useStore()

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <div className="min-h-screen flex flex-col bg-firm-darker">
      <Header />
      <main className="flex-1">
        <Dashboard />
      </main>
    </div>
  )
}

export default App
