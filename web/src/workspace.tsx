import { useEffect, useState, type FormEvent } from 'react';
import { Admin } from './admin';
import { api, fileUpload, formatSize, formatTime, roleLabels, type FileType, type User } from './api';
import { DocumentPanel, type Panel } from './document-panel';

export type DocumentRow = {
  id: string; ownerId: string; owner: string; filename: string; type: FileType; size: number; updatedAt: string;
  deletedBy?: string; deletedAt?: string;
  actions: { download: boolean; version: boolean; manage: boolean };
};

type DocumentPage = { documents: DocumentRow[]; total: number; page: number; pageSize: number; canUpload: boolean };
type Area = 'documents' | 'trash' | 'admin';
const pageNames: Record<Area, string> = { documents: 'Documents', trash: 'Trash', admin: 'Administration' };

export function Workspace({ user, sessionError }: { user: User; sessionError: string }) {
  const [area, setArea] = useState<Area>('documents');
  const [files, setFiles] = useState<DocumentPage | null>(null);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selection, setSelection] = useState<{ id: string; panel: Panel } | null>(null);
  const [confirmation, setConfirmation] = useState<DocumentRow | null>(null);
  const [purging, setPurging] = useState(false);
  const trash = area === 'trash';

  const reload = () => setRefresh((current) => current + 1);
  useEffect(() => {
    if (area === 'admin') {
      return;
    }
    const controller = new AbortController();
    const params = new URLSearchParams({ view: trash ? 'trash' : 'active', q: search, page: String(page) });
    if (type) params.set('type', type);
    setLoading(true);
    setError('');
    void api<DocumentPage>('/documents?' + params, { signal: controller.signal }).then((result) => {
      if (result.documents.length === 0 && page > 1) {
        setPage(page - 1);
      } else {
        setFiles(result);
      }
    }).catch((reason: Error) => {
      if (!controller.signal.aborted) {
        setFiles(null);
        setError(reason.message);
      }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [area, trash, page, search, type, refresh]);

  function navigate(next: Area) {
    setSelection(null);
    setConfirmation(null);
    setSearch('');
    setType('');
    setPage(1);
    setNotice('');
    setError('');
    if (next !== area) {
      setFiles(null);
      setLoading(true);
      setArea(next);
    }
  }

  async function act(action: () => Promise<void>, message: string) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(message);
      reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The request failed.');
    } finally {
      setBusy(false);
    }
  }

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get('file');
    if (file instanceof File && file.name) {
      void act(async () => {
        await api('/documents', fileUpload(file));
        form.reset();
        setSearch('');
        setType('');
        setPage(1);
      }, 'Document uploaded.');
    }
  }

  function applyRemoval(file: DocumentRow, permanently: boolean) {
    void act(async () => {
      await api('/documents/' + file.id + (permanently ? '/purge' : ''), { method: 'DELETE' });
      setSelection(null);
      setConfirmation(null);
    }, permanently ? 'Document deleted permanently.' : 'Document moved to trash.');
  }

  const selected = files?.documents.find(({ id }) => id === selection?.id);
  const tabs = (user.role === 'admin' ? ['documents', 'trash', 'admin'] : ['documents', 'trash']) as Area[];

  return (
    <main className="workspace">
      <h1>Document workspace</h1>
      <p className="account">Signed in as {user.name} <span>{roleLabels[user.role]}</span></p>
      {sessionError && <p className="feedback" role="alert">{sessionError}</p>}
      <nav className="workspace-nav" aria-label="Workspace">
        {tabs.map((tab) => <button key={tab} className="secondary" aria-current={area === tab ? 'page' : undefined}
          onClick={() => navigate(tab)}>{pageNames[tab]}</button>)}
      </nav>
      {area === 'admin' && user.role === 'admin' ? <Admin currentUser={user} /> : <>
        <section aria-labelledby="document-heading">
          <h2 id="document-heading">{pageNames[area]}</h2>
          {!trash && files?.canUpload && <form onSubmit={upload} className="surface inline-form upload-form">
            <label>Upload a document <input name="file" type="file" accept=".pdf,.csv,.txt" required /></label>
            <button disabled={busy}>{busy ? 'Working…' : 'Upload'}</button>
          </form>}
          <div className="inline-form filters">
            <label>Search by filename <input type="search" value={search} onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }} maxLength={255} /></label>
            <label>File type <select value={type} onChange={(event) => {
              setType(event.target.value);
              setPage(1);
            }}><option value="">All types</option><option value="pdf">PDF</option>
              <option value="csv">CSV</option><option value="txt">TXT</option></select></label>
          </div>
          {error && <p className="feedback" role="alert">{error}</p>}
          {notice && <p role="status">{notice}</p>}
          {loading && <p role="status">Loading documents…</p>}
          {!loading && !files && <button className="secondary" onClick={reload}>Try again</button>}
          {!loading && files && <>
            <p className="result-count">{files.total} {files.total === 1 ? 'document' : 'documents'}</p>
            {files.total === 0 && <p className="surface">{trash ? 'No matching documents in trash.' : 'No matching documents.'}</p>}
            <ul className="document-list">
              {files.documents.map((file) => <li className="document-row" key={file.id}>
                <div className="row-identity">
                  <span className="file-type">{file.type.toUpperCase()}</span>
                  <div>
                    <h3>{file.filename}</h3>
                    <p>{file.owner} · {formatSize(file.size)} · {formatTime(file.updatedAt)}</p>
                    {file.deletedAt && <p>Deleted by {file.deletedBy} · {formatTime(file.deletedAt)}</p>}
                  </div>
                </div>
                <div className="row-actions">
                  {file.actions.download && <>
                    <a className="action" href={'/api/documents/' + file.id + '/download' + (trash ? '?view=trash' : '')}>Download</a>
                    <button className="secondary" onClick={() => setSelection({ id: file.id, panel: 'versions' })}>Versions</button>
                  </>}
                  {file.actions.manage && (trash ? <>
                    <button className="secondary" disabled={busy} onClick={() => void act(async () => {
                      await api('/documents/' + file.id + '/restore', { method: 'POST' });
                      setSelection(null);
                    }, 'Document restored.')}>Restore</button>
                    <button className="danger" disabled={busy} onClick={() => { setConfirmation(file); setPurging(true); }}>Delete permanently</button>
                  </> : <>
                    <button className="secondary" onClick={() => setSelection({ id: file.id, panel: 'grants' })}>Share</button>
                    <button className="secondary" onClick={() => setSelection({ id: file.id, panel: 'links' })}>Links</button>
                    <button className="danger" disabled={busy} onClick={() => { setConfirmation(file); setPurging(false); }}>Trash</button>
                  </>)}
                </div>
              </li>)}
            </ul>
            {files.total > files.pageSize && <div className="row-actions pagination">
              <button className="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {page}</span>
              <button className="secondary" disabled={page * files.pageSize >= files.total} onClick={() => setPage(page + 1)}>Next</button>
            </div>}
          </>}
        </section>
        {confirmation && <section className="surface" aria-label="Confirm removal">
          <h3>{purging ? 'Delete this document permanently?' : 'Move this document to trash?'}</h3>
          <p>{confirmation.filename}</p>
          <div className="row-actions">
            <button className="danger" disabled={busy} onClick={() => applyRemoval(confirmation, purging)}>
              {purging ? 'Confirm permanent deletion' : 'Move to trash'}
            </button>
            <button className="secondary" onClick={() => setConfirmation(null)}>Cancel</button>
          </div>
        </section>}
        {selected && selection && <DocumentPanel key={selected.id + selection.panel} document={selected}
          panel={selection.panel} trash={trash} user={user} onUpdate={reload} onClose={() => setSelection(null)} />}
      </>}
    </main>
  );
}
