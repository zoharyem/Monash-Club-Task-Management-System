import { useState } from 'react'
import { apiGet, API_BASE } from '../shared/lib/api'

type TestResponse = { ok: boolean; msg: string }
type Status = 'idle' | 'loading' | 'success' | 'error'

export default function App() {
  const [data, setData] = useState<TestResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')

  async function fetchTest() {
    setStatus('loading')
    setError(null)
    setData(null)
    try {
      const res = await apiGet<TestResponse>('/test/')
      setData(res)
      setStatus('success')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setStatus('error')
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-100 to-slate-200 text-slate-900">
      <header className="border-b bg-white/70 backdrop-blur">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight">Monash Clubs — Local Test</h1>
          <span className="text-sm text-slate-500">SPA ↔ API connectivity</span>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-4xl p-6">
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-6 transition hover:shadow-md hover:ring-slate-300">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Backend Connection</h2>
              <p className="text-sm text-slate-500 mt-1">
                API base:{' '}
                <code className="rounded bg-slate-100 px-1 py-[2px]">{API_BASE}</code>
              </p>
            </div>

            <div className="flex items-center gap-2">
              {status === 'loading' ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" />
                  Checking…
                </span>
              ) : status === 'success' ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Connected
                </span>
              ) : status === 'error' ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-rose-100 px-3 py-1 text-sm text-rose-700">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  Disconnected
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  Idle
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={fetchTest}
              disabled={status === 'loading'}
              className="appearance-none rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium shadow-sm
                         hover:bg-slate-50 hover:-translate-y-0.5 hover:shadow-md
                         active:translate-y-0 active:shadow-sm
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400
                         disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {status === 'loading' ? 'Pinging…' : 'Ping API'}
            </button>

            <a
              href="http://localhost:8000/api/test/"
              className="text-sm text-slate-600 underline decoration-slate-300 underline-offset-4
                         hover:text-slate-800 hover:decoration-slate-500 transition"
              target="_blank"
              rel="noreferrer"
            >
              Open raw endpoint
            </a>
          </div>

          {/* Response panel only appears after first click */}
          {status !== 'idle' && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-700">Response</h3>
              <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-800 overflow-auto">
                {status === 'loading' && <span>Loading…</span>}
                {status === 'error' && <span className="text-rose-600">Error: {error}</span>}
                {status === 'success' && <pre>{JSON.stringify(data, null, 2)}</pre>}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="mx-auto w-full max-w-4xl p-6 text-center text-xs text-slate-500">
        Vite + React + TypeScript + Tailwind — Local dev
      </footer>
    </div>
  )
}
