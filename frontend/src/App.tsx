import { useEffect, useState } from 'react'
import { apiGet } from './lib/api'
import { API_BASE } from './lib/api'

type TestResponse = { ok: boolean; msg: string }

export default function App() {
  const [data, setData] = useState<TestResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  async function fetchTest() {
    setLoading(true)
    setError(null)
    try {
      const res = await apiGet<TestResponse>('/test/')
      setData(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTest()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 text-slate-900">
      <header className="border-b bg-white/70 backdrop-blur">
        <div className="mx-auto max-w-3xl px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Monash Clubs — Local Test</h1>
          <span className="text-sm text-slate-500">SPA ↔ API connectivity</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl p-6">
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Backend Connection</h2>
              <p className="text-sm text-slate-500 mt-1">
                API base:&nbsp;
                <code className="rounded bg-slate-100 px-1 py-[2px]">
                  {API_BASE}
                </code>
              </p>
            </div>

            <div className="flex items-center gap-2">
              {loading ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" />
                  Checking…
                </span>
              ) : error ? (
                <span className="inline-flex items-center gap-2 rounded-full bg-rose-100 px-3 py-1 text-sm text-rose-700">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  Disconnected
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Connected
                </span>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              onClick={fetchTest}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-slate-50 active:scale-[0.99]"
            >
              Ping API
            </button>
            <a
              href="http://localhost:8000/api/test/"
              className="text-sm text-slate-500 underline"
              target="_blank"
              rel="noreferrer"
            >
              Open raw endpoint
            </a>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-700">Response</h3>
            <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-800 overflow-auto">
              {loading && <span>Loading…</span>}
              {!loading && error && <span className="text-rose-600">Error: {error}</span>}
              {!loading && !error && (
                <pre>{JSON.stringify(data, null, 2)}</pre>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="mx-auto max-w-3xl p-6 text-center text-xs text-slate-500">
        Vite + React + TypeScript + Tailwind — Local dev
      </footer>
    </div>
  )
}
