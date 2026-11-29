export type Role = 'admin' | 'editor' | 'viewer';
export type User = { id: string; username: string; name: string; role: Role };
export type FileType = 'pdf' | 'csv' | 'txt';

export const roleLabels = { admin: 'Admin', editor: 'Editor', viewer: 'Viewer' };

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch('/api' + path, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? 'The request failed. Try again.');
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export function json(method: string, body: Record<string, unknown>): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

export function fileUpload(file: File): RequestInit {
  const body = new FormData();
  body.append('file', file);
  return { method: 'POST', body };
}

export function formatSize(bytes: number) {
  if (bytes < 1000) {
    return bytes + ' B';
  }
  return bytes < 1_000_000 ? (bytes / 1000).toFixed(1) + ' KB' : (bytes / 1_000_000).toFixed(1) + ' MB';
}

export function formatTime(time: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(time));
}
