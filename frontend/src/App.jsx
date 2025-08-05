import { useState, useEffect } from 'react';

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/test/')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Backend Connectivity Test</h1>

      {error && (
        <p style={{ color: 'red' }}>
          Error: {error}
        </p>
      )}

      {!data && !error && <p>Loading...</p>}

      {data && (
        <pre
          style={{
            background: '#f0f0f0',
            padding: '1rem',
            borderRadius: '4px',
          }}
        >
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  );
}
