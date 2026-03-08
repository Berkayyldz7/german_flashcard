
const isDev = !process.env.NODE_ENV || process.env.NODE_ENV === 'development';

const fromEnv = process.env.REACT_APP_API_BASE;
const host = window.location.hostname;
const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '::1';

let API_BASE;

if (isDev) {
  if (fromEnv) {
    API_BASE = fromEnv; // ör: http://192.168.1.44:5001
  } else {
    // CRA dev proxy kullan: package.json -> "proxy": "http://127.0.0.1:5001"
    API_BASE = '';
  }
} else {
  if (fromEnv) {
    API_BASE = fromEnv;
  } else if (isLocalHost) {
    // localhost'ta build serve edilirken reverse proxy olmayabilir.
    API_BASE = 'http://127.0.0.1:5001';
  } else {
    // PROD: aynı origin + /api reverse-proxy varsayımı
    API_BASE = `${window.location.origin}`;
  }
}

export { API_BASE };
