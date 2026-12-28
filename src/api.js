// Talks to the Time4Padel API and keeps the sign-in session.
const BASE = `${(import.meta.env.VITE_API_BASE || "").replace(/\/$/, "")}/api`;
const KEY = "t4p.session";

const readSession = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
};

let session = readSession();
let refreshing = null;
let onExpired = () => {};

export const hasSession = () => Boolean(session);
export const sessionEmail = () => session?.email || "";
export const setSessionExpiredHandler = (fn) => { onExpired = fn; };

const saveSession = (tokens, { email, remember }) => {
  session = {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + tokens.expires_in * 1000,
    email,
    remember,
  };
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
  (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(session));
};

export const clearSession = () => {
  session = null;
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const MAX_BUSY_RETRIES = 4;

const send = async (method, path, body, token, attempt = 0) => {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  // AWS turned the request away before running it, so any kind of request is safe to repeat.
  if (res.status === 429 && attempt < MAX_BUSY_RETRIES) {
    await new Promise(done => setTimeout(done, 300 * 2 ** attempt * (1 + Math.random())));
    return send(method, path, body, token, attempt + 1);
  }
  const text = await res.text();
  let data = null;
  let readable = true;
  try { data = text ? JSON.parse(text) : null; } catch { readable = false; }
  if (!res.ok || !readable) {
    const message = res.status >= 500 ? null : data?.message;
    throw new ApiError(message || "Something went wrong. Please try again.", res.status);
  }
  return data;
};

const expire = () => {
  clearSession();
  onExpired();
  return new ApiError("Your session has ended. Please sign in again.", 401);
};

// Several requests can need a new token at once; they share one refresh.
const refresh = () => {
  refreshing ??= send("POST", "/auth/refresh", { refresh_token: session.refreshToken })
    .then(tokens => saveSession(tokens, session))
    .catch(err => { throw err.status === 0 || err.status >= 500 ? err : expire(); })
    .finally(() => { refreshing = null; });
  return refreshing;
};

const request = async (method, path, body) => {
  if (!session) throw expire();
  if (Date.now() > session.expiresAt - 60_000) await refresh();
  try {
    return await send(method, path, body, session.accessToken);
  } catch (err) {
    if (err.status !== 401) throw err;
  }
  await refresh();
  try {
    return await send(method, path, body, session.accessToken);
  } catch (err) {
    throw err.status === 401 ? expire() : err;
  }
};

const id = encodeURIComponent;

export const api = {
  // Sign-in
  signUp: async (email, password) =>
    saveSession(await send("POST", "/auth/signup", { email, password }), { email, remember: true }),
  signIn: async (email, password, remember) =>
    saveSession(await send("POST", "/auth/signin", { email, password }), { email, remember }),
  forgotPassword: (email) => send("POST", "/auth/forgot-password", { email }),
  resetPassword: (email, code, password) =>
    send("POST", "/auth/confirm-forgot-password", { email, confirmation_code: code, new_password: password }),
  changePassword: (current, next) =>
    request("POST", "/auth/change-password", { current_password: current, new_password: next }),

  // Public
  venues: () => send("GET", "/venues"),
  ranks: () => send("GET", "/ranks"),

  // Profile. A new account has no profile until onboarding is finished.
  me: () => request("GET", "/me").catch(err => {
    if (err.status === 404) return null;
    throw err;
  }),
  updateMe: (patch) => request("PATCH", "/me", patch),
  uploadPhoto: async (file) => {
    const { uploadUrl, key } = await request("POST", "/me/avatar/presign", { contentType: file.type });
    const res = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file })
      .catch(() => null);
    if (!res?.ok) throw new ApiError("The photo couldn't be uploaded. Please try again.", res?.status || 0);
    return key;
  },

  // People
  users: () => request("GET", "/users"),
  friends: () => request("GET", "/friends"),
  addFriend: (userId) => request("POST", `/friends/${id(userId)}`),
  removeFriend: (userId) => request("DELETE", `/friends/${id(userId)}`),

  // Bookings and matches
  slots: (venueId, courtId, date) =>
    request("GET", `/venues/${id(venueId)}/courts/${id(courtId)}/slots?date=${date}`),
  reservations: () => request("GET", "/reservations/me"),
  reserve: (reservation) => request("POST", "/reservations", reservation),
  invite: (reservationId, userIds) => request("PATCH", `/reservations/${id(reservationId)}`, { addInvited: userIds }),
  cancelReservation: (reservationId) => request("DELETE", `/reservations/${id(reservationId)}`),
  leaveReservation: (reservationId) => request("POST", `/reservations/${id(reservationId)}/leave`),
  matches: () => request("GET", "/matches"),
  // Includes the ones already played.
  matchesWith: (userId) => request("GET", `/matches?playerIn=${id(userId)}`),
  joinMatch: (matchId) => request("POST", `/matches/${id(matchId)}/join`),
  leaveMatch: (matchId) => request("POST", `/matches/${id(matchId)}/leave`),
};
