/**
 * Sanitasi string input sederhana untuk menghindari spasi berlebih atau karakter kontrol.
 */
export function sanitizeTextInput(value: string, maxLength = 300): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validasi URL gambar agar hanya menerima path lokal (./... atau /...), data URL gambar terbatas, atau https/http.
 */
export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') || trimmed.startsWith('./')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Validasi URL deployment Google Apps Script Web App (/exec).
 */
export function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    return (
      parsed.hostname === 'script.google.com' ||
      parsed.hostname.endsWith('.googleusercontent.com')
    );
  } catch {
    return false;
  }
}

/**
 * Hashing SHA-256 menggunakan Web Crypto API untuk verifikasi lokal Mode Demo.
 * Catatan keamanan: autentikasi/MFA/PIN di sisi browser BUKAN proteksi produksi.
 * Pindahkan validasi kredensial ke backend (mis. Code.gs / Firebase Auth) saat rilis publik.
 */
export async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fallback-${(hash >>> 0).toString(16)}`;
}

export const DEFAULT_ADMIN_USERNAME = 'adminwassa';
export const DEFAULT_DEMO_EMAIL = 'admin@wassa.demo';
