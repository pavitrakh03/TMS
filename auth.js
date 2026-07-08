// ============================================================
// SHARED HELPER UTILITIES
// ============================================================

/** Format a Firestore Timestamp or JS Date into a readable string */
function formatDate(value) {
  if (!value) return "—";
  const d = value.toDate ? value.toDate() : new Date(value);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

/** Returns true if a deadline (Timestamp/Date) is in the past */
function isOverdue(deadline) {
  if (!deadline) return false;
  const d = deadline.toDate ? deadline.toDate() : new Date(deadline);
  return d.getTime() < Date.now();
}

/** Days remaining until a deadline, can be negative */
function daysUntil(deadline) {
  if (!deadline) return null;
  const d = deadline.toDate ? deadline.toDate() : new Date(deadline);
  const diffMs = d.getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/** Escape user text before injecting into innerHTML */
function escapeHTML(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Initials from a full name, for avatar badges */
function initials(name) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/** Small toast notification, top-right corner */
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container") || (() => {
    const c = document.createElement("div");
    c.id = "toast-container";
    document.body.appendChild(c);
    return c;
  })();

  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `<span class="toast__dot"></span><span>${escapeHTML(message)}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("toast--visible"));

  setTimeout(() => {
    toast.classList.remove("toast--visible");
    setTimeout(() => toast.remove(), 300);
  }, 4200);
}

/** Simple confirm dialog wrapper (kept centralized in case we swap it for a modal later) */
function confirmAction(message) {
  return window.confirm(message);
}

/** Redirect helper that also clears any cached role info if logging out */
function goTo(page) {
  window.location.href = page;
}

/** Guard: attach an auth-state listener that redirects unauthenticated users to index.html */
function requireAuth(onReady) {
  auth.onAuthStateChanged((user) => {
    if (!user) {
      goTo("index.html");
      return;
    }
    onReady(user);
  });
}

/** Fetch (and cache in sessionStorage) the current user's role + name from Firestore */
async function getUserProfile(uid) {
  const cached = sessionStorage.getItem(`profile:${uid}`);
  if (cached) return JSON.parse(cached);

  const doc = await db.collection("users").doc(uid).get();
  if (!doc.exists) return null;
  const data = { uid, ...doc.data() };
  sessionStorage.setItem(`profile:${uid}`, JSON.stringify(data));
  return data;
}
