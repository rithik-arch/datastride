import { useEffect, useState } from 'react';
import { api, formatTime, type FileType } from './api';

type LinkInfo = { filename: string; type: FileType; expiresAt: string; remainingMs: number };
type Preview = { info: LinkInfo; text?: string; url?: string };

export function AnonymousViewer({ token }: { token: string }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const path = '/public/links/' + encodeURIComponent(token);
    let deadline: number | undefined;
    let objectUrl: string | undefined;
    let ended = false;

    const end = (text: string) => {
      ended = true;
      setPreview(null);
      setMessage(text);
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
    const validate = async () => {
      if (ended || controller.signal.aborted) {
        return;
      }
      try {
        const info = await api<LinkInfo>(path, { signal: controller.signal });
        if (ended || controller.signal.aborted) {
          return;
        }
        clearTimeout(deadline);
        deadline = window.setTimeout(() => end('This link expired.'), Math.max(0, info.remainingMs));
        return info;
      } catch (error) {
        if (!controller.signal.aborted) {
          end(error instanceof Error ? error.message : 'Could not verify this link.');
        }
      }
    };

    void (async () => {
      const info = await validate();
      if (!info) {
        return;
      }
      try {
        const response = await fetch('/api' + path + '/content', { signal: controller.signal });
        if (!response.ok) {
          const body = await response.json().catch(() => null) as { error?: string } | null;
          throw new Error(body?.error ?? 'Could not load this document.');
        }
        const content = await response.blob();
        const text = info.type === 'pdf' ? undefined : await content.text();
        if (ended || controller.signal.aborted) {
          return;
        }
        objectUrl = info.type === 'pdf' ? URL.createObjectURL(content) : undefined;
        setPreview({ info, text, url: objectUrl });
      } catch (error) {
        if (!controller.signal.aborted) {
          end(error instanceof Error ? error.message : 'Could not load this document.');
        }
      }
    })();

    const refresh = () => { if (!document.hidden) void validate(); };
    const poll = window.setInterval(refresh, 3000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      window.clearInterval(poll);
      window.clearTimeout(deadline);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [token]);

  return (
    <>
      <header className="masthead"><div className="masthead-inner"><span className="brand">Datastride</span></div></header>
      <main className="workspace">
        <h1>{preview?.info.filename ?? 'Shared document'}</h1>
        {message && <p role="alert">{message}</p>}
        {!message && !preview && <p role="status">Loading document…</p>}
        {preview && <>
          <p className="account">Link ends {formatTime(preview.info.expiresAt)}</p>
          {preview.url
            ? <iframe className="shared-preview" src={preview.url} title={preview.info.filename} />
            : <pre className="shared-preview">{preview.text}</pre>}
        </>}
      </main>
    </>
  );
}
