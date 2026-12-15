import { useCallback, useEffect, useState } from 'react';
import './App.css';

interface Session {
  id: string;
  code: string;
  createdAt: string;
}

interface SharedFile {
  id: string;
  originalName: string;
  size: number;
  uploadedAt: string;
}

type Role = 'sender' | 'receiver';

interface ApiResponse {
  success?: boolean;
  message?: string;
  session?: Session;
  files?: SharedFile[];
  token?: string;
  role?: Role;
}

const readResponse = async (response: Response): Promise<ApiResponse> => {
  try {
    return await response.json() as ApiResponse;
  } catch {
    return {};
  }
};

const authHeaders = (accessToken: string) => ({
  Authorization: `Bearer ${accessToken}`,
});

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const apiUrl = (path: string) => `${API_URL}${path}`;

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [files, setFiles] = useState<SharedFile[]>([]);
  const [role, setRole] = useState<Role | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const clearSession = () => {
    sessionStorage.removeItem('localdrop_token');
    setSession(null);
    setToken(null);
    setRole(null);
    setFiles([]);
  };

  const refreshFiles = useCallback(async (accessToken: string) => {
    const response = await fetch(apiUrl('/api/files'), {
      headers: authHeaders(accessToken),
    });

    const data = await readResponse(response);

    if (!response.ok) {
      throw new Error(data.message || 'Could not load files');
    }

    setFiles(data.files ?? []);
  }, []);

  // Restore this browser's session after a page refresh.
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = sessionStorage.getItem('localdrop_token');

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(apiUrl('/api/session'), {
          headers: authHeaders(savedToken),
        });

        const data = await readResponse(response);

        if (!response.ok || !data.session || !data.role) {
          clearSession();
          return;
        }

        setToken(savedToken);
        setSession(data.session);
        setRole(data.role);

        if (data.role === 'receiver') {
          await refreshFiles(savedToken);
        }
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : 'Unable to restore session'
        );
      } finally {
        setLoading(false);
      }
    };

    void restoreSession();
  }, [refreshFiles]);

  // Receivers automatically check for newly uploaded files.
  useEffect(() => {
    if (role !== 'receiver' || !token) return;

    const pollFiles = async () => {
      try {
        await refreshFiles(token);
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : 'Could not refresh incoming files'
        );
      }
    };

    const interval = window.setInterval(() => {
      void pollFiles();
    }, 2000);

    return () => window.clearInterval(interval);
  }, [refreshFiles, role, token]);

  const createSession = async () => {
    setBusy(true);
    setMessage('');

    try {
      const response = await fetch(apiUrl('/api/session'), {
        method: 'POST',
      });

      const data = await readResponse(response);

      if (!response.ok || !data.session || !data.token) {
        throw new Error(data.message || 'Could not create session');
      }

      sessionStorage.setItem('localdrop_token', data.token);
      setToken(data.token);
      setSession(data.session);
      setRole('sender');
      setFiles([]);
      setMessage('Sharing session is ready. You are the Sender.');
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not create session'
      );
    } finally {
      setBusy(false);
    }
  };

  const joinSession = async () => {
    if (joinCode.trim().length !== 6) {
      setMessage('Enter your six-character sharing code.');
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      const response = await fetch(apiUrl('/api/session/join'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: joinCode.trim() }),
      });

      const data = await readResponse(response);

      if (!response.ok || !data.session || !data.token) {
        throw new Error(data.message || 'Could not join session');
      }

      sessionStorage.setItem('localdrop_token', data.token);
      setToken(data.token);
      setSession(data.session);
      setRole('receiver');
      setFiles([]);
      setJoinCode('');
      setMessage('Joined successfully. You are the Receiver.');

      await refreshFiles(data.token);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not join session'
      );
    } finally {
      setBusy(false);
    }
  };

  const uploadFiles = async (selectedFiles: FileList | null) => {
    if (!selectedFiles?.length || !session || !token || role !== 'sender') {
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      for (const file of Array.from(selectedFiles)) {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(apiUrl('/api/files/upload'), {
          method: 'POST',
          headers: authHeaders(token),
          body: formData,
        });

        const data = await readResponse(response);

        if (!response.ok) {
          throw new Error(data.message || `Could not upload ${file.name}`);
        }
      }

      setMessage('Files uploaded successfully. Receivers can now see them.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  const downloadFile = async (file: SharedFile) => {
    if (!token || role !== 'receiver') return;

    try {
      const response = await fetch(
        apiUrl(`/api/files/${encodeURIComponent(file.id)}/download`),
        {
          headers: authHeaders(token),
        }
      );

      if (!response.ok) {
        const data = await readResponse(response);
        throw new Error(data.message || 'Download failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = file.originalName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Download failed');
    }
  };

  const copySharingCode = async () => {
    if (!session) return;

    try {
      await navigator.clipboard.writeText(session.code);
      setMessage('Sharing code copied.');
    } catch {
      setMessage('Could not copy the sharing code.');
    }
  };

  const endSession = async () => {
    if (!token || role !== 'sender') return;

    if (!window.confirm('End this session and delete all uploaded files?')) {
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      const response = await fetch(apiUrl('/api/session'), {
        method: 'DELETE',
        headers: authHeaders(token),
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || 'Could not end session');
      }

      clearSession();
      setMessage('Session ended and its files deleted.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not end session');
    } finally {
      setBusy(false);
    }
  };

  const leaveSession = () => {
    clearSession();
    setMessage('You left the session.');
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <main className="loading">
        <span className="loading-mark">L</span>
        Loading LocalDrop...
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="LocalDrop home">
          <span className="brand-mark">L</span>
          <span>LocalDrop</span>
        </a>
        <span className="connection">
          <span className="status-dot" />
          Local network
        </span>
      </header>

      <section className="hero">
        <span className="eyebrow">File sharing</span>
        <h1>
          Share files. <br />
          <span>Keep them private.</span>
        </h1>
        <p>Fast, simple file sharing over your local network.</p>
      </section>

      {message && (
        <div className="message" role="status">
          {message}
        </div>
      )}

      {!session ? (
        <section className="session-card start-card">
          <div className="card-icon" aria-hidden="true">↗</div>
          <h2>Start sharing</h2>
          <p>Create a private sharing session to begin.</p>

          <button
            className="primary-button"
            onClick={() => void createSession()}
            disabled={busy}
          >
            {busy ? 'Creating...' : 'Create sharing session'}
          </button>

          <div className="join-divider">
            <span>OR</span>
          </div>

          <h3>Join a session</h3>
          <p>Enter the six-character code.</p>

          <form
            className="join-form"
            onSubmit={(event) => {
              event.preventDefault();
              void joinSession();
            }}
          >
            <input
              type="text"
              placeholder="Enter sharing code"
              maxLength={6}
              value={joinCode}
              onChange={(event) =>
                setJoinCode(event.target.value.toUpperCase())
              }
              disabled={busy}
            />

            <button
              className="primary-button"
              type="submit"
              disabled={busy || joinCode.trim().length !== 6}
            >
              {busy ? 'Joining...' : 'Join Session'}
            </button>
          </form>
        </section>
      ) : (
        <>
          <section className="session-card active-card">
            <div className="session-heading">
              <div>
                <span className="eyebrow">Your session</span>
                <h2>
                  {role === 'sender'
                    ? 'You are the Sender'
                    : 'You are the Receiver'}
                </h2>
              </div>
              <span className="active-pill">Active</span>
            </div>

            {role === 'sender' ? (
              <>
                <p className="code-label">Sharing code</p>
                <div className="session-code">{session.code}</div>
                <p className="session-hint">
                  Share this code with people who should receive your files.
                </p>
                <button
                  className="secondary-button"
                  onClick={() => void copySharingCode()}
                >
                  Copy sharing code
                </button>
              </>
            ) : (
              <p className="session-hint">
                Connected as a Receiver. Files sent by the Sender will appear
                below automatically.
              </p>
            )}
          </section>

          {role === 'sender' && (
            <section className="upload-section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">File transfer</span>
                  <h2>Send your files</h2>
                </div>
              </div>

              <label
                className={`dropzone${busy ? ' busy' : ''}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  if (!busy) {
                    void uploadFiles(event.dataTransfer.files);
                  }
                }}
              >
                <span className="upload-icon" aria-hidden="true">↑</span>
                <strong>
                  {busy ? 'Uploading...' : 'Choose files to upload'}
                </strong>
                <span>or drag and drop here</span>
                <input
                  type="file"
                  multiple
                  disabled={busy}
                  onChange={(event) => {
                    void uploadFiles(event.target.files);
                    event.target.value = '';
                  }}
                />
              </label>
            </section>
          )}

          {role === 'receiver' && (
            <section className="files-section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">Incoming transfer</span>
                  <h2>Received files</h2>
                </div>
                <span className="file-count">
                  {files.length} {files.length === 1 ? 'file' : 'files'}
                </span>
              </div>

              {files.length === 0 ? (
                <p className="empty-state">
                  Waiting for the Sender to upload files...
                </p>
              ) : (

                <div className="file-list">
                  {files.map((file) => (
                    <div className="file-row" key={file.id}>
                      <div className="file-icon" aria-hidden="true">▤</div>
                      <div className="file-info">
                        <strong>{file.originalName}</strong>
                        <span>{formatBytes(file.size)}</span>
                      </div>
                      <button
                        className="download-button"
                        onClick={() => void downloadFile(file)}
                      >
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {role === 'sender' ? (
            <button
              className="end-button"
              onClick={() => void endSession()}
              disabled={busy}
            >
              End sharing session
            </button>
          ) : (
            <button
              className="end-button"
              onClick={leaveSession}
              disabled={busy}
            >
              Leave session
            </button>
          )}
        </>
      )}

      <footer>
        <span>LocalDrop</span>
        <span>Your files stay on your local network.</span>
      </footer>
    </main>
  );
}

export default App;
