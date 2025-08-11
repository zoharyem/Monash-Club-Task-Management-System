import { useEffect, useState } from 'react'
import { apiGet } from './lib/api'

export default function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    apiGet('/test/')
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then(setData)
      .catch(e => setError(e.message))
  }, [])

  if (error) return <pre>Error: {error}</pre>
  if (!data) return <p>Loading…</p>
  return <pre>{JSON.stringify(data, null, 2)}</pre>
}
