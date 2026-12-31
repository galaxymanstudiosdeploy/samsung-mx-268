/**
 * Native Android APK Bridge (window.AndroidNativeBridge)
 * Gracefully no-ops in regular desktop/tablet browsers & GitHub Pages PWA mode.
 */

const pendingHttpRequests = new Map();
let reqSeq = 0;

if (typeof window !== 'undefined') {
  window.__onAndroidHttpResponse = (payload) => {
    if (!payload || !payload.requestId) return;
    const entry = pendingHttpRequests.get(payload.requestId);
    if (!entry) return;
    pendingHttpRequests.delete(payload.requestId);

    if (payload.error) {
      entry.reject(new Error(payload.error));
      return;
    }
    entry.resolve({
      status: Number(payload.status || 0),
      ok: Number(payload.status || 0) >= 200 && Number(payload.status || 0) < 300,
      body: String(payload.body || '')
    });
  };
}

export function isAndroidNativeApp() {
  try {
    return typeof window !== 'undefined' && Boolean(window.AndroidNativeBridge?.isNativeApp?.());
  } catch {
    return false;
  }
}

export function nativeFetchText(url) {
  return new Promise((resolve, reject) => {
    if (!isAndroidNativeApp() || !window.AndroidNativeBridge?.fetchRemoteJsonAsync) {
      reject(new Error('Native Android HTTP bridge not available'));
      return;
    }
    const requestId = `req_${Date.now()}_${++reqSeq}`;
    const timer = setTimeout(() => {
      if (pendingHttpRequests.has(requestId)) {
        pendingHttpRequests.delete(requestId);
        reject(new Error('Native HTTP request timed out'));
      }
    }, 18000);

    pendingHttpRequests.set(requestId, {
      resolve: (res) => {
        clearTimeout(timer);
        resolve({ ...res, text: res.body });
      },
      reject: (err) => {
        clearTimeout(timer);
        reject(err);
      }
    });

    try {
      window.AndroidNativeBridge.fetchRemoteJsonAsync(requestId, String(url));
    } catch (err) {
      clearTimeout(timer);
      pendingHttpRequests.delete(requestId);
      reject(err);
    }
  });
}

export async function nativeFetchJson(url) {
  const res = await nativeFetchText(url);
  let json = null;
  try {
    const clean = String(res.body || '').replace(/^\uFEFF/, '');
    json = clean ? JSON.parse(clean) : null;
  } catch {
    json = { error: res.body || `HTTP ${res.status}` };
  }
  return { ...res, data: json };
}

export function syncAndroidSystemBars(isDark) {
  try {
    if (isAndroidNativeApp()) {
      window.AndroidNativeBridge.setThemeBars(Boolean(isDark));
    }
  } catch {}
}

export function shareQuoteNatively(title, text) {
  try {
    if (isAndroidNativeApp() && window.AndroidNativeBridge?.shareText) {
      window.AndroidNativeBridge.shareText(String(title || 'Samsung MX Quote'), String(text || ''));
      return true;
    }
  } catch {}
  return false;
}
