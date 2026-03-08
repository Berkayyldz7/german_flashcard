import { getToken } from './auth';
import { API_BASE } from '../lib/apiBase';

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Istek zaman asimina ugradi. Backend/DB yanit vermiyor olabilir.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchCards(topic) {
  const q = topic && topic !== 'All' ? `?topic=${encodeURIComponent(topic)}` : '';
  const res = await fetchWithTimeout(`${API_BASE}/api/cards${q}`);
  if (!res.ok) throw new Error('Kartlar alinamadi');
  return res.json();
}

export async function createCard(data) {
  const res = await fetchWithTimeout(`${API_BASE}/api/cards`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Kart eklenemedi');
  return res.json();
}

export async function updateCard(id, data) {
  const res = await fetchWithTimeout(`${API_BASE}/api/cards/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Kart guncellenemedi');
  return res.json();
}

export async function deleteCard(id) {
  const res = await fetchWithTimeout(`${API_BASE}/api/cards/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Delete failed');
  return res.json();
}

export async function importCards(items) {
  const res = await fetchWithTimeout(`${API_BASE}/api/cards/import`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(items),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Import basarisiz');
  return res.json();
}

export async function exportCards() {
  const res = await fetchWithTimeout(`${API_BASE}/api/cards/export`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Export failed');
  return res.json();
}
