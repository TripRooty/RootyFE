import './App.css'

function App() {

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Logo */}
        <div className="space-y-2">
          <h1 className="font-paperozi font-black text-5xl text-point tracking-tight">TripRooty</h1>
          <p className="font-paperozi font-medium text-muted-foreground font-medium text-balance">편리한 여행 계획</p>
        </div>

        <div className="flex flex-col gap-3 pt-8">
          <button
            className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-point px-6 text-white font-primary"
          >
            시작하기
          </button>
          <button
            className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-border bg-transparent px-6 text-base font-primary text-foreground transition-colors hover:bg-accent hover:text-accent-foreground active:bg-accent/80"
          >
            로그인 하기
          </button>
        </div>
      </div>
    </div>
    
  )
}

export default App
