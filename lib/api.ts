const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export function apiBase() {
  return BASE;
}

function headers(token: string, json = true) {
  const h: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (json) h['Content-Type'] = 'application/json';
  return h;
}

// ── Auth ──────────────────────────────────────────
export async function login(username: string, password: string) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return res;
}

// ── Channel users ─────────────────────────────────
export async function getAllData(token: string) {
  const res = await fetch(`${BASE}/admin/channel-users`, { headers: headers(token) });
  if (!res.ok) throw new Error('Failed to load data');
  return res.json();
}

export async function saveChannelUsers(token: string, channelKey: 'tech' | 'marketing', userIds: string) {
  const res = await fetch(`${BASE}/admin/channel-users/${channelKey}`, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify({ userIds }),
  });
  return res.json();
}

export async function saveAllUsers(token: string, userIds: string) {
  const res = await fetch(`${BASE}/admin/all-users`, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify({ userIds }),
  });
  return res.json();
}

export async function seedFromEnv(token: string) {
  const res = await fetch(`${BASE}/admin/channel-users/seed-from-env`, {
    method: 'POST',
    headers: headers(token),
  });
  return res.json();
}

// ── Roles ─────────────────────────────────────────
export async function saveRoles(token: string, roles: Array<{ name: string; id: string }>) {
  const res = await fetch(`${BASE}/admin/roles`, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify({ roles }),
  });
  return res.json();
}

// ── Messages ──────────────────────────────────────
export async function saveMessages(token: string, reminder: string, missing: string, shame: string) {
  const res = await fetch(`${BASE}/admin/daily-config/messages`, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify({ reminder, missing, shame }),
  });
  return res.json();
}

// ── Leave map ─────────────────────────────────────
export async function saveLeaveMap(token: string, map: Record<string, string>) {
  const res = await fetch(`${BASE}/admin/daily-config/leave-map`, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify({ map }),
  });
  return res.json();
}

// ── State ─────────────────────────────────────────
export async function getState(token: string) {
  const res = await fetch(`${BASE}/admin/daily-config/state`, { headers: headers(token) });
  return res.json();
}

export async function resetState(token: string) {
  const res = await fetch(`${BASE}/admin/daily-config/state/reset`, {
    method: 'POST',
    headers: headers(token),
  });
  return res.json();
}

// ── Triggers ──────────────────────────────────────
export async function triggerEndpoint(token: string, path: string) {
  const res = await fetch(`${BASE}${path}`, { headers: headers(token) });
  return { status: res.status, data: await res.json() };
}

// ── Compose ───────────────────────────────────────
export async function postMessage(
  token: string,
  channelKey: string,
  content: string,
  imageUrl?: string,
  file?: File,
) {
  if (file) {
    const form = new FormData();
    form.append('channelKey', channelKey);
    form.append('content', content);
    form.append('image', file, file.name);
    const res = await fetch(`${BASE}/admin/post-message`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    return res.json();
  }
  const res = await fetch(`${BASE}/admin/post-message`, {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify({ channelKey, content, imageUrl: imageUrl || undefined }),
  });
  return res.json();
}
