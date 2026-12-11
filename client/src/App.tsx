import { useEffect, useState } from "react";
import './App.css';
interface Session {
  id: string;
  code: string;
  createdAt: string;

}

interface SharedFile {
  id: string;
  originalName: string;
  createdAt: string;

}
interface HealthResponse {
  success: boolean;
  message: string;
  timestamp: string;
}
function App() {
  function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [files, setFiles] = useState<SharedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const refreshFiles = async () => {
    const response = await fetch('/api/files');

    if (!response.ok) {
      throw new Error('Could not load shared files');
    }

    const data = await response.json();
    setFiles(data.files);
  };

  const refreshSession = async () => {
    const response = await fetch('/api/session');

    if (response.status === 401) {
      setSession(null);
      setFiles([]);
      return;
    }

    if (!response.ok) {
      throw new Error('Could not load session');
    }

    const data = await response.json();
    setSession(data.session);
    await refreshFiles();
  };

  useEffect(() => {
    refreshSession()
      .catch(() => setMessage('Unable to connect to LocalDrop server'))
      .finally(() => setLoading(false));
  }, []);

  const createSession = async () => {
    setBusy(true);
    setMessage('');
  
    try {
      const response = await fetch('/api/session', {
        method: POST,

      })
    }
  }
}}

export default App;
