import { useEffect, useState } from "react";
interface HealthResponse {
  success: boolean;
  message: string;
  timestamp: string;
}

function App() {
  const [status, setStatus] = useState('Connecting...');
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    fetch('/api/health')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Server request failed');
        }

        return response.json() as Promise<HealthResponse>;
      })
      .then((data) => {
        setStatus(data.message);
        setConnected(data.success);
      })
      .catch(() => {
        setStatus('Unable to connect to LocalDrop server');
        setConnected(false);
      });
  }, []);
  
  return (
    <main style={{ padding: '40px', fontFamily: 'sans-serif' }}>
    <h1>LocalDrop</h1>
    <p> Share Files</p>
    <h2> Backend Connection Status</h2>
    <p>Status: {connected ? 'Connected' : status}</p>
    <p>{status} </p>
  </main>
);
}

export default App;
