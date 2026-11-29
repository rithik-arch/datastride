import { useEffect, useState, type FormEvent } from 'react';
import { api, json, roleLabels, type Role, type User } from './api';

export type Group = { id: string; name: string; memberIds: string[] };

export function Admin({ currentUser }: { currentUser: User }) {
  const [users, setUsers] = useState<User[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.all([
      api<{ users: User[] }>('/admin/users', { signal: controller.signal }),
      api<{ groups: Group[] }>('/admin/groups', { signal: controller.signal }),
    ]).then(([people, teams]) => {
      setUsers(people.users);
      setGroups(teams.groups);
    }).catch((reason: Error) => {
      if (!controller.signal.aborted) setError(reason.message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, []);

  async function run(action: () => Promise<void>, confirmation: string) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(confirmation);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The request failed.');
    } finally {
      setBusy(false);
    }
  }

  function createGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const { group } = await api<{ group: Group }>('/admin/groups', json('POST', { name }));
      setGroups([...groups, group]);
      setName('');
    }, 'Group created.');
  }

  function changeMember(group: Group, member: string, method: 'PUT' | 'DELETE') {
    void run(async () => {
      const updated = await api<{ group: Group }>('/admin/groups/' + group.id + '/members/' + member, { method });
      setGroups(groups.map((team) => team.id === group.id ? updated.group : team));
    }, method === 'PUT' ? 'Member added.' : 'Member removed.');
  }

  return (
    <section aria-label="Administration">
      <h2>Administration</h2>
      {error && <p className="feedback" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {loading ? <p role="status">Loading accounts and groups…</p> : <>
        <div className="surface">
          <h3>User roles</h3>
          <ul className="item-list">
            {users.map((user) => <li key={user.id}>
              <span>{user.name}</span>
              <select aria-label={user.name + ' role'} value={user.role} disabled={busy || user.id === currentUser.id}
                onChange={(event) => {
                  const role = event.target.value as Role;
                  void run(async () => {
                    const updated = await api<{ user: User }>('/admin/users/' + user.id + '/role', json('PATCH', { role }));
                    setUsers(users.map((person) => person.id === user.id ? updated.user : person));
                  }, 'Role updated.');
                }}>
                {Object.entries(roleLabels).map(([role, label]) => <option value={role} key={role}>{label}</option>)}
              </select>
            </li>)}
          </ul>
        </div>
        <div className="surface">
          <h3>Groups</h3>
          <form className="inline-form" onSubmit={createGroup}>
            <label>Group name <input value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} /></label>
            <button disabled={busy}>Create group</button>
          </form>
          {groups.length === 0 && <p>No groups yet.</p>}
          {groups.map((group) => <div className="group" key={group.id}>
            <h4>{group.name}</h4>
            {group.memberIds.length === 0 && <p>No members yet.</p>}
            <ul className="item-list">
              {group.memberIds.map((id) => <li key={id}>
                <span>{users.find((user) => user.id === id)?.name ?? 'Unknown user'}</span>
                <button className="secondary" disabled={busy} onClick={() => changeMember(group, id, 'DELETE')}>Remove</button>
              </li>)}
            </ul>
            <select aria-label={'Add a member to ' + group.name} disabled={busy} value="" onChange={(event) => {
              if (event.target.value) changeMember(group, event.target.value, 'PUT');
            }}>
              <option value="">Add a member</option>
              {users.filter((user) => !group.memberIds.includes(user.id)).map((user) =>
                <option key={user.id} value={user.id}>{user.name}</option>)}
            </select>
          </div>)}
        </div>
      </>}
    </section>
  );
}
