import { useEffect, useState } from 'react';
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

interface ApiResponse {
  success?: boolean;
  message?: string;
  session?: Session;
  files?: SharedFile[];
}

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [files, setFiles] = useState<SharedFile[]>([]);
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const readResponse = async (response: Response): Promise<ApiResponse> => {
    try {
      return await response.json() as ApiResponse;
    } catch {
      return {};
    }
  };

  const refreshFiles = async () => {
    const response = await fetch('/api/files');
    const data = await readResponse(response);

    if (!response.ok) {
      throw new Error(data.message || 'Could not load shared files');
    }

    setFiles(data.files ?? []);
  };

  const refreshSession = async () => {
    const response = await fetch('/api/session');

    if (response.status === 401) {
      setSession(null);
      setFiles([]);
      return;
    }

    const data = await readResponse(response);
    if (!response.ok) {
      throw new Error(data.message || 'Could not load session');
    }

    if (!data.session) {
      throw new Error('The server did not return a sharing session');
    }

    setSession(data.session);
    await refreshFiles();
  };

  useEffect(() => {
    // Fetching the server session is external synchronization on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshSession()
      .catch((error: unknown) => {
        setMessage(error instanceof Error ? error.message : 'Unable to connect to LocalDrop server');
      })
      .finally(() => setLoading(false));
    // refreshSession is intentionally scoped to mount-time initialization.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createSession = async () => {
    setBusy(true);
    setMessage('');

    try {
      const response = await fetch('/api/session', { method: 'POST' });
      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || 'Could not create session');
      }
      if (!data.session) {
        throw new Error('The server did not return a sharing session');
      }

      setSession(data.session);
      setFiles([]);
      setMessage('Sharing session is ready.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not create session');
    } finally {
      setBusy(false);
    }
  };

  const joinSession = async () => {
    if (joinCode.trim().length !== 6) {
      setMessage('Enter your six character sharing code');
      return;

    }

    setBusy(true);
    setMessage('');

    try{
      const response = await fetch('/api/session/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',

        },
        body: JSON.stringify({ code: joinCode.trim() }),

      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || 'Could not join session');

      }

      if (!data.session) {
        throw new Error('The server did not return a sharing session');

      }

      setSession(data.session);
      await refreshFiles();
      setJoinCode('');
      setMessage('Joined sharing session succesfully');
    
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not join session');


    } finally {
      setBusy(false);
    } 
  };

  const uploadFiles = async (selectedFiles: FileList | null) => {
    if (!selectedFiles?.length || !session) return;

    setBusy(true);
    setMessage('');

    try {
      for (const file of Array.from(selectedFiles)) { 
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/files/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await readResponse(response);

        if (!response.ok) {
          throw new Error(data.message || `Could not upload ${file.name}`);
        }
      }

      await refreshFiles();
      setMessage('Files uploaded successfully.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  };

  const downloadFile = (file: SharedFile) => {
    window.location.assign(`/api/files/${encodeURIComponent(file.id)}/download`);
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
    if (!window.confirm('End this session and delete all uploaded files?')) {
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      const response = await fetch('/api/session', { method: 'DELETE' });
      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || 'Could not end session');
      }

      setSession(null);
      setFiles([]);
      setMessage('Session ended and its files deleted.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not end session');
    } finally {
      setBusy(false);
    }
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
          <button className="primary-button" onClick={() => void createSession()} disabled={busy}>
            {busy ? 'Creating...' : 'Create sharing session'}
          </button>
          <div className='join-divider'>
            <span>OR</span>
          </div>

          <h3>Join An Session</h3>
          <p>Enter the six character code</p>
          <form className='join-form'
          onSubmit={(event) => {
            event.preventDefault();
            void joinSession();
            
          }}
          >
            <input type='text'
            placeholder='Enter Sharing Code'
            maxLength={6}
            value={joinCode}
            onChange={(event) => 
              setJoinCode(event.target.value.toUpperCase())
            }
            disabled={busy}
            />
            <button className='primary-button'
            type='submit'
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
                <h2>You are ready to share</h2>
              </div>
              <span className="active-pill">Active</span>
            </div>

            <p className="code-label">Sharing code</p>
            <div className="session-code">{session.code}</div>
            <p className="session-hint">Share this code with people on your local network.</p>
            <button className="secondary-button" onClick={() => void copySharingCode()}>
              Copy sharing code
            </button>
          </section>

          <section className="upload-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">File transfer</span>
                <h2>Send your files</h2>
              </div>
              <span className="file-count">
                {files.length} {files.length === 1 ? 'file' : 'files'}
              </span>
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
              <strong>{busy ? 'Uploading...' : 'Choose files to upload'}</strong>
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

          <section className="files-section">
            <h2>Shared files</h2>
            {files.length === 0 ? (
              <p className="empty-state">No files shared yet.</p>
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
                      onClick={() => downloadFile(file)}
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <button className="end-button" onClick={() => void endSession()} disabled={busy}>
            End sharing session
          </button>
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
