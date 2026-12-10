import type { GoogleProfile } from './shopLogic';

/**
 * Google Client ID comes from the VITE_GOOGLE_CLIENT_ID build variable
 * (set as a GitHub Actions variable named GOOGLE_CLIENT_ID, see README).
 */
export const GOOGLE_CLIENT_ID: string = (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '').trim();

const GIS_SRC = 'https://accounts.google.com/gsi/client';
const GOOGLE_CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const VALID_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];

interface GoogleIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
    use_fedcm_for_prompt?: boolean;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
  disableAutoSelect: () => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } };
  }
}

let gisPromise: Promise<GoogleIdApi> | null = null;

export function loadGoogleIdentity(): Promise<GoogleIdApi> {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (gisPromise) return gisPromise;

  gisPromise = new Promise<GoogleIdApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.id) resolve(window.google.accounts.id);
      else reject(new Error('Google Identity Services unavailable'));
    };
    script.onerror = () => reject(new Error('ไม่สามารถโหลด Google Sign-In ได้'));
    document.head.appendChild(script);
  }).catch((err) => {
    gisPromise = null;
    throw err;
  });

  return gisPromise;
}

export function googleSignOut(): void {
  try {
    window.google?.accounts?.id?.disableAutoSelect();
  } catch {
    // ignore
  }
}

function base64UrlToBytes(input: string): Uint8Array {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function decodeJsonPart<T>(part: string): T {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(part))) as T;
}

interface JwtHeader {
  alg: string;
  kid?: string;
}

interface JwtPayload {
  iss?: string;
  aud?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean | string;
  name?: string;
  picture?: string;
  exp?: number;
  iat?: number;
}

interface Jwk extends JsonWebKey {
  kid?: string;
}

let certsCache: { keys: Jwk[]; fetchedAt: number } | null = null;

async function getGoogleKeys(forceRefresh = false): Promise<Jwk[]> {
  if (!forceRefresh && certsCache && Date.now() - certsCache.fetchedAt < 60 * 60 * 1000) {
    return certsCache.keys;
  }
  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) throw new Error('ไม่สามารถตรวจสอบกุญแจของ Google ได้');
  const data = (await res.json()) as { keys: Jwk[] };
  certsCache = { keys: data.keys, fetchedAt: Date.now() };
  return data.keys;
}

export type VerifiedGoogleToken = { profile: GoogleProfile; expiresAt: number };

/**
 * Verifies a Google ID token fully in the browser: RS256 signature against Google's public keys,
 * issuer, audience (our client id), expiry and verified email. Throws on any failure.
 */
export async function verifyGoogleIdToken(
  credential: string,
  clientId: string = GOOGLE_CLIENT_ID
): Promise<VerifiedGoogleToken> {
  if (!clientId) throw new Error('ยังไม่ได้ตั้งค่า Google Client ID');

  const parts = credential.split('.');
  if (parts.length !== 3) throw new Error('โทเคนไม่ถูกต้อง');

  const header = decodeJsonPart<JwtHeader>(parts[0]);
  const payload = decodeJsonPart<JwtPayload>(parts[1]);
  if (header.alg !== 'RS256') throw new Error('อัลกอริทึมของโทเคนไม่ถูกต้อง');

  let keys = await getGoogleKeys();
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await getGoogleKeys(true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) throw new Error('ไม่พบกุญแจที่ใช้ตรวจสอบโทเคน');

  const key = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );
  const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const signature = base64UrlToBytes(parts[2]);
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, signature, signed);
  if (!valid) throw new Error('ลายเซ็นของโทเคนไม่ถูกต้อง');

  if (!payload.iss || !VALID_ISSUERS.includes(payload.iss)) throw new Error('ผู้ออกโทเคนไม่ถูกต้อง');
  if (payload.aud !== clientId) throw new Error('โทเคนนี้ไม่ได้ออกให้เว็บไซต์นี้');
  if (!payload.exp || payload.exp * 1000 <= Date.now()) throw new Error('เซสชัน Google หมดอายุ');
  if (!payload.sub || !payload.email) throw new Error('ข้อมูลบัญชี Google ไม่ครบถ้วน');
  if (payload.email_verified !== true && payload.email_verified !== 'true') {
    throw new Error('อีเมล Google ยังไม่ได้รับการยืนยัน');
  }

  return {
    profile: {
      sub: payload.sub,
      email: payload.email,
      name: payload.name ?? '',
      picture: payload.picture,
    },
    expiresAt: payload.exp * 1000,
  };
}
