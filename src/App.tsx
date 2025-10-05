function App() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background p-6">
      {/* 그라디언트 */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-44 -z-10 bg-gradient-to-b from-sky-100 to-white" />

      <div className="mx-auto flex w-full max-w-md flex-col min-h-[calc(100vh-3rem*2)] text-center">
        {/* TripRooty */}
        <div className="space-y-2 pt-24">
          <h1 className="font-primary font-black text-point text-5xl tracking-tight">TripRooty</h1>
          <p className="font-primary text-muted-foreground text-balance">편리한 여행 계획</p>
        </div>
        <div className="mt-auto mb-10 flex flex-col gap-3">
          <button className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-point px-6 text-white font-primary">
            시작하기
          </button>
          <button className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-point bg-transparent px-6 text-base font-primary text-point">
            로그인 하기
          </button>
        </div>
      </div>
    </div>
  );
}

export default App
