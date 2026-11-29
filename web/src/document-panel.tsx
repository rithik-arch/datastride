import { useEffect, useState, type FormEvent } from 'react';
import { api, fileUpload, formatSize, formatTime, json, type User } from './api';
import type { DocumentRow } from './workspace';

type Version = { id: string; uploadedAt: string; uploader: string; size: number; current: boolean };
type Link = { id: string; expiresAt: string };
type Permission = 'view' | 'edit';
type Grant = { recipientId: string; level: Permission };
type Grants = { users: Grant[]; groups: Grant[] };
type Targets = { users: User[]; groups: { id: string; name: string }[] };
export type Panel = 'versions' | 'grants' | 'links';

export function DocumentPanel({ document, panel, trash, user, onUpdate, onClose }: {
  document: DocumentRow;
  panel: Panel;
  trash: boolean;
  user: User;
  onUpdate: () => void;
  onClose: () => void;
}) {
  const path = '/documents/' + document.id;
  const suffix = trash ? '?view=trash' : '';
  const [versions, setVersions] = useState<Version[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [grants, setGrants] = useState<Grants>({ users: [], groups: [] });
  const [targets, setTargets] = useState<Targets>({ users: [], groups: [] });
  const [recipient, setRecipient] = useState('');
  const [createdUrl, setCreatedUrl] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    async function load() {
      try {
        if (panel === 'versions') {
          setVersions((await api<{ versions: Version[] }>(path + '/versions' + suffix, options)).versions);
        } else if (panel === 'links') {
          setLinks((await api<{ links: Link[] }>(path + '/links', options)).links);
        } else {
          const [shareGrants, people] = await Promise.all([
            api<Grants>(path + '/grants', options), api<Targets>('/share-targets', options),
          ]);
          setGrants(shareGrants);
          setTargets(people);
        }
      } catch (reason) {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not load this panel.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [panel, path, suffix, refresh]);

  async function run(action: () => Promise<void>, confirmation: string) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(confirmation);
      setRefresh((previous) => previous + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The request failed.');
    } finally {
      setBusy(false);
    }
  }

  function uploadVersion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get('file');
    if (file instanceof File && file.name) {
      void run(async () => {
        await api(path + '/versions', fileUpload(file));
        form.reset();
        onUpdate();
      }, 'Version added.');
    }
  }

  function share(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const level = new FormData(event.currentTarget).get('level');
    void run(async () => {
      await api(path + '/grants/' + recipient, json('PUT', { level }));
      setRecipient('');
    }, 'Access saved.');
  }

  function issueLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minutes = Number(new FormData(event.currentTarget).get('minutes'));
    void run(async () => {
      const link = await api<{ path: string }>(path + '/links', json('POST', { minutes }));
      setCreatedUrl(new URL(link.path, window.location.origin).href);
    }, 'Link created. Copy it now to share access.');
  }

  const headings = { versions: 'Version history', grants: 'Sharing', links: 'Temporary links' };
  const target = targets.users.find((person) => 'users/' + person.id === recipient);
  const canGiveEdit = user.role === 'admin' && target?.role !== 'viewer';

  return (
    <section className="surface document-panel" aria-label={headings[panel] + ' for ' + document.filename}>
      <div className="panel-heading">
        <div><h3>{headings[panel]}</h3><p>{document.filename}</p></div>
        <button className="secondary" onClick={onClose}>Close</button>
      </div>
      {loading && <p role="status">Loading…</p>}
      {error && <p className="feedback" role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {!loading && panel === 'versions' && <>
        {document.actions.version && !trash && <form className="inline-form upload-form" onSubmit={uploadVersion}>
          <label>New version <input type="file" name="file" accept={'.' + document.type} required /></label>
          <button disabled={busy}>Upload version</button>
        </form>}
        <ul className="item-list">
          {versions.map((version) => <li key={version.id}>
            <span>{version.uploader} · {formatTime(version.uploadedAt)} · {formatSize(version.size)}
              {version.current && ' · Current'}</span>
            <a className="action" href={'/api' + path + '/versions/' + version.id + '/download' + suffix}>Download</a>
          </li>)}
        </ul>
      </>}
      {!loading && panel === 'grants' && <>
        <form className="inline-form" onSubmit={share}>
          <label>Recipient <select value={recipient} required onChange={(event) => setRecipient(event.target.value)}>
            <option value="">Choose a user or group</option>
            <optgroup label="Users">
              {targets.users.filter((person) => person.id !== document.ownerId).map((person) =>
                <option key={person.id} value={'users/' + person.id}>{person.name}</option>)}
            </optgroup>
            <optgroup label="Groups">
              {targets.groups.map((group) => <option key={group.id} value={'groups/' + group.id}>{group.name}</option>)}
            </optgroup>
          </select></label>
          <label>Access <select name="level" key={recipient}>
            <option value="view">Can view</option>
            {canGiveEdit && <option value="edit">Can edit</option>}
          </select></label>
          <button disabled={busy}>Save access</button>
        </form>
        {grants.users.length + grants.groups.length === 0 && <p>No one else has been granted access.</p>}
        <ul className="item-list">
          {(['users', 'groups'] as const).flatMap((kind) => grants[kind].map((grant) => <li key={kind + grant.recipientId}>
            <span>{targets[kind].find(({ id }) => id === grant.recipientId)?.name ??
              (user.id === grant.recipientId ? user.name : 'Unknown recipient')} · {grant.level === 'edit' ? 'Can edit' : 'Can view'}</span>
            <button className="secondary" disabled={busy} onClick={() =>
              void run(async () => { await api(path + '/grants/' + kind + '/' + grant.recipientId, { method: 'DELETE' }); }, 'Access removed.')
            }>Revoke</button>
          </li>))}
        </ul>
      </>}
      {!loading && panel === 'links' && <>
        <form className="inline-form" onSubmit={issueLink}>
          <label>Link duration <select name="minutes">
            <option value="15">15 minutes</option><option value="60">1 hour</option><option value="1440">24 hours</option>
          </select></label>
          <button disabled={busy}>Create link</button>
        </form>
        {createdUrl && <div className="inline-form">
          <label>Shareable URL <input readOnly value={createdUrl} onFocus={(event) => event.currentTarget.select()} /></label>
          <button className="secondary" onClick={() => void navigator.clipboard.writeText(createdUrl)
            .then(() => setNotice('Link copied.')).catch(() => setError('Select and copy the link.'))}>Copy URL</button>
        </div>}
        {links.length === 0 && <p>No active links.</p>}
        <ul className="item-list">
          {links.map((link) => <li key={link.id}>
            <span>Ends {formatTime(link.expiresAt)}</span>
            <button className="secondary" disabled={busy} onClick={() => void run(async () => {
              await api(path + '/links/' + link.id, { method: 'DELETE' });
              setCreatedUrl('');
            }, 'Link revoked.')}>Revoke link</button>
          </li>)}
        </ul>
      </>}
    </section>
  );
}
