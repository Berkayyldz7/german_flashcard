// const BASE = process.env.REACT_APP_API_BASE || 'http://192.168.1.29:5001';
import { API_BASE } from "../lib/apiBase";

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function getToken() {
  return localStorage.getItem('token') || '';
}
export function setToken(t) {
  if (t) localStorage.setItem('token', t);
  else localStorage.removeItem('token');
}

export async function login(username, password) {
  const url = `${API_BASE}/api/auth/login`;
  try {
    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Login başarısız');
    return res.json();
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(`Sunucu zaman asimina ugradi. URL: ${url}`);
    }
    if (err instanceof TypeError) {
      throw new Error(`Backend erisilemiyor. URL: ${url}`);
    }
    throw err;
  }
}

export async function register(username, password, email) {
  const url = `${API_BASE}/api/auth/register`;
  try {
    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, email }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Register başarısız');
    return res.json();
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error(`Sunucu zaman asimina ugradi. URL: ${url}`);
    }
    if (err instanceof TypeError) {
      throw new Error(`Backend erisilemiyor. URL: ${url}`);
    }
    throw err;
  }
}

export async function me() {
  const res = await fetchWithTimeout(`${API_BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${getToken()}` }
  });
  if (!res.ok) return null;
  return res.json();
}
