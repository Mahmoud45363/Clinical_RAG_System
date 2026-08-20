/**
 * Authentication utility module.
 * Stores credentials in localStorage for demo purposes.
 * In production, this should use a proper backend + database.
 */

export interface UserCredential {
  username: string;
  password: string;
  createdAt: string;
}

const CREDENTIALS_KEY = "clinical_rag_credentials";
const SESSION_KEY = "clinical_rag_session";

/* ─── Credential Storage ─── */

export function getStoredCredentials(): UserCredential[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(CREDENTIALS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveCredential(cred: UserCredential): void {
  const existing = getStoredCredentials();
  // Replace if username already exists
  const filtered = existing.filter((c) => c.username !== cred.username);
  filtered.push(cred);
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(filtered));
}

export function deleteCredential(username: string): void {
  const existing = getStoredCredentials();
  const filtered = existing.filter((c) => c.username !== username);
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(filtered));
}

/* ─── Login / Session ─── */

export function login(username: string, password: string): boolean {
  const credentials = getStoredCredentials();
  const match = credentials.find(
    (c) => c.username === username && c.password === password
  );
  if (match) {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ username, loggedInAt: new Date().toISOString() })
    );
    return true;
  }
  return false;
}

export function logout(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getSession(): { username: string; loggedInAt: string } | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}

/* ─── Random Generator ─── */

const adjectives = [
  "Swift", "Bright", "Silent", "Noble", "Brave", "Keen",
  "Calm", "Wise", "Bold", "Vivid", "Pure", "Sage",
  "Azure", "Lunar", "Solar", "Cyber", "Quantum", "Neon",
];

const nouns = [
  "Falcon", "Phoenix", "Cipher", "Prism", "Vertex", "Nexus",
  "Atlas", "Orbit", "Pulse", "Helix", "Titan", "Spark",
  "Shield", "Arrow", "Forge", "Storm", "Frost", "Blaze",
];

export function generateUsername(): string {
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(Math.random() * 999) + 1;
  return `${adj}${noun}${num}`;
}

export function generatePassword(length: number = 16): string {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const digits = "0123456789";
  const symbols = "!@#$%&*?";
  const all = upper + lower + digits + symbols;

  // Ensure at least one of each type
  let password = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    digits[Math.floor(Math.random() * digits.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
  ];

  for (let i = password.length; i < length; i++) {
    password.push(all[Math.floor(Math.random() * all.length)]);
  }

  // Shuffle
  for (let i = password.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [password[i], password[j]] = [password[j], password[i]];
  }

  return password.join("");
}
