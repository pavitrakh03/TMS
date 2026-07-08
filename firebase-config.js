/* ============================================================
   STUDENT TASK MANAGER — DESIGN SYSTEM
   Theme: "The Ledger" — an academic planner/gradebook aesthetic.
   Palette:
     --ink        #1B2A4A  (headings, primary text, nav)
     --paper      #F6F3EC  (background — warm, not cream/AI-beige)
     --paper-line #E4DFD1  (rule lines, borders)
     --slate      #3D5A80  (secondary / links / info)
     --gold       #C98A3E  (accent — deadlines, highlights)
     --sage       #587B6F  (completed / success)
     --clay       #B4543A  (pending / overdue / danger)
   Type:
     Display: "Fraunces"      (headings — a ledger's title page)
     Body:    "Work Sans"     (everything else — clean, legible)
     Mono:    "JetBrains Mono"(dates, ids, tags — the ledger's handwriting)
   ============================================================ */

@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Work+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

:root {
  --ink: #1B2A4A;
  --ink-soft: #445070;
  --paper: #F6F3EC;
  --paper-raised: #FDFCF8;
  --paper-line: #E4DFD1;
  --slate: #3D5A80;
  --slate-soft: #E8EEF5;
  --gold: #C98A3E;
  --gold-soft: #F5E6CE;
  --sage: #587B6F;
  --sage-soft: #DEEAE4;
  --clay: #B4543A;
  --clay-soft: #F5DED6;

  --radius-sm: 6px;
  --radius: 10px;
  --radius-lg: 16px;
  --shadow-sm: 0 1px 2px rgba(27, 42, 74, 0.08);
  --shadow: 0 6px 20px rgba(27, 42, 74, 0.10);
  --shadow-lg: 0 16px 40px rgba(27, 42, 74, 0.16);

  --font-display: 'Fraunces', Georgia, serif;
  --font-body: 'Work Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
}

* { box-sizing: border-box; }
html, body { height: 100%; }

body {
  margin: 0;
  font-family: var(--font-body);
  background: var(--paper);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4 {
  font-family: var(--font-display);
  color: var(--ink);
  margin: 0 0 0.4em;
  line-height: 1.15;
}

a { color: var(--slate); }
button { font-family: var(--font-body); cursor: pointer; }

::selection { background: var(--gold-soft); color: var(--ink); }

:focus-visible {
  outline: 2px solid var(--slate);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    transition-duration: 0.001ms !important;
  }
}

/* ---------------- Layout shells ---------------- */

.auth-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
}

@media (max-width: 860px) {
  .auth-shell { grid-template-columns: 1fr; }
  .auth-shell__brand { display: none; }
}

.auth-shell__brand {
  background: var(--ink);
  color: var(--paper);
  padding: 56px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
}

.auth-shell__brand::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    repeating-linear-gradient(to bottom, transparent, transparent 43px, rgba(246,243,236,0.06) 44px);
  pointer-events: none;
}

.brand-mark {
  font-family: var(--font-mono);
  font-size: 13px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold-soft);
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-mark__dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--gold);
}

.auth-shell__brand h1 {
  font-size: clamp(38px, 5vw, 56px);
  color: var(--paper);
  max-width: 480px;
  font-weight: 600;
}

.auth-shell__brand p {
  color: #C7CEDE;
  font-size: 16px;
  max-width: 420px;
  line-height: 1.6;
}

.brand-tally {
  display: flex;
  gap: 28px;
  font-family: var(--font-mono);
  font-size: 13px;
  color: #9AA6C2;
}

.brand-tally strong {
  display: block;
  font-family: var(--font-display);
  font-size: 26px;
  color: var(--paper);
  font-weight: 600;
}

.auth-shell__form {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
}

/* ---------------- Auth card ---------------- */

.card {
  background: var(--paper-raised);
  border: 1px solid var(--paper-line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 40px 36px;
}

.auth-card h2 {
  font-size: 26px;
  margin-bottom: 4px;
}

.auth-card__sub {
  color: var(--ink-soft);
  font-size: 14px;
  margin-bottom: 24px;
}

.role-toggle {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  background: var(--slate-soft);
  padding: 4px;
  border-radius: var(--radius);
  margin-bottom: 22px;
}

.role-toggle button {
  border: none;
  background: transparent;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 14px;
  color: var(--ink-soft);
  transition: background 0.18s ease, color 0.18s ease;
}

.role-toggle button.active {
  background: var(--ink);
  color: var(--paper);
}

.tabs {
  display: flex;
  gap: 20px;
  border-bottom: 1px solid var(--paper-line);
  margin-bottom: 22px;
}

.tabs button {
  border: none;
  background: none;
  padding: 8px 2px 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-soft);
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}

.tabs button.active {
  color: var(--ink);
  border-bottom-color: var(--gold);
}

.field {
  margin-bottom: 16px;
}

.field label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-soft);
  margin-bottom: 6px;
}

.field input, .field textarea, .field select {
  width: 100%;
  font-family: var(--font-body);
  font-size: 15px;
  padding: 11px 13px;
  border: 1px solid var(--paper-line);
  border-radius: var(--radius-sm);
  background: #fff;
  color: var(--ink);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.field input:focus, .field textarea:focus, .field select:focus {
  border-color: var(--slate);
  box-shadow: 0 0 0 3px rgba(61, 90, 128, 0.14);
  outline: none;
}

.field small {
  display: block;
  margin-top: 6px;
  color: var(--ink-soft);
  font-size: 12px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: var(--radius-sm);
  padding: 12px 18px;
  font-weight: 600;
  font-size: 14px;
  transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.15s ease;
}

.btn:active { transform: translateY(1px); }

.btn-primary {
  background: var(--ink);
  color: var(--paper);
  width: 100%;
}
.btn-primary:hover { background: #26375c; }

.btn-gold {
  background: var(--gold);
  color: #fff;
}
.btn-gold:hover { background: #b87a30; }

.btn-outline {
  background: transparent;
  border: 1px solid var(--paper-line);
  color: var(--ink);
}
.btn-outline:hover { border-color: var(--slate); }

.btn-danger {
  background: transparent;
  color: var(--clay);
  border: 1px solid var(--clay-soft);
}
.btn-danger:hover { background: var(--clay-soft); }

.btn-sm { padding: 8px 12px; font-size: 13px; }

.auth-error {
  background: var(--clay-soft);
  color: var(--clay);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
  font-size: 13px;
  margin-bottom: 16px;
  display: none;
}
.auth-error.show { display: block; }

.hidden { display: none !important; }

/* ---------------- App shell (dashboards) ---------------- */

.app-shell {
  display: grid;
  grid-template-columns: 250px 1fr;
  min-height: 100vh;
}

@media (max-width: 900px) {
  .app-shell { grid-template-columns: 1fr; }
  .sidebar { position: fixed; z-index: 40; height: 100%; transform: translateX(-100%); transition: transform 0.22s ease; }
  .sidebar.open { transform: translateX(0); }
  .sidebar-overlay { display: none; position: fixed; inset: 0; background: rgba(27,42,74,0.4); z-index: 30; }
  .sidebar-overlay.show { display: block; }
}

.sidebar {
  background: var(--ink);
  color: var(--paper);
  padding: 26px 20px;
  display: flex;
  flex-direction: column;
  width: 250px;
}

.sidebar__brand {
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--gold-soft);
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 34px;
}
.sidebar__brand .brand-mark__dot { width: 7px; height: 7px; }

.sidebar__section {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #8792AC;
  margin: 18px 0 8px 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  color: #C7CEDE;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 3px;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
}

.nav-item:hover { background: rgba(255,255,255,0.06); color: #fff; }

.nav-item.active {
  background: var(--gold);
  color: #fff;
}

.nav-item__icon { width: 18px; text-align: center; flex-shrink: 0; }

.sidebar__spacer { flex: 1; }

.sidebar__user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: var(--radius-sm);
  background: rgba(255,255,255,0.05);
  margin-bottom: 10px;
}

.avatar {
  width: 34px; height: 34px;
  border-radius: 50%;
  background: var(--gold);
  color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700;
  flex-shrink: 0;
  font-family: var(--font-mono);
}

.sidebar__user-info { min-width: 0; }
.sidebar__user-name { font-size: 13px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sidebar__user-role { font-size: 11px; color: #9AA6C2; text-transform: capitalize; }

/* ---------------- Main content ---------------- */

.main {
  padding: 28px 36px 60px;
  max-width: 1080px;
  width: 100%;
}

@media (max-width: 640px) {
  .main { padding: 20px 16px 48px; }
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
  gap: 16px;
}

.topbar__title h1 { font-size: 26px; }
.topbar__title p { color: var(--ink-soft); font-size: 14px; margin: 0; }

.topbar__actions { display: flex; align-items: center; gap: 12px; }

.menu-toggle {
  display: none;
  background: var(--paper-raised);
  border: 1px solid var(--paper-line);
  border-radius: var(--radius-sm);
  width: 40px; height: 40px;
  font-size: 18px;
}
@media (max-width: 900px) { .menu-toggle { display: inline-flex; align-items:center; justify-content:center; } }

.bell {
  position: relative;
  background: var(--paper-raised);
  border: 1px solid var(--paper-line);
  border-radius: 50%;
  width: 40px; height: 40px;
  display: flex; align-items: center; justify-content: center;
  font-size: 16px;
}

.bell__badge {
  position: absolute;
  top: -4px; right: -4px;
  background: var(--clay);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  border-radius: 50%;
  min-width: 17px; height: 17px;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-mono);
  border: 2px solid var(--paper);
}

/* ---------------- Stat strip ---------------- */

.stat-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 14px;
  margin-bottom: 30px;
}

.stat-card {
  background: var(--paper-raised);
  border: 1px solid var(--paper-line);
  border-radius: var(--radius);
  padding: 16px 18px;
  position: relative;
  overflow: hidden;
}

.stat-card__label {
  font-size: 12px;
  color: var(--ink-soft);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 6px;
}

.stat-card__value {
  font-family: var(--font-display);
  font-size: 30px;
  font-weight: 600;
}

.stat-card--gold .stat-card__value { color: var(--gold); }
.stat-card--sage .stat-card__value { color: var(--sage); }
.stat-card--clay .stat-card__value { color: var(--clay); }
.stat-card--slate .stat-card__value { color: var(--slate); }

/* ---------------- Section headers ---------------- */

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  gap: 12px;
  flex-wrap: wrap;
}

.section-head h2 { font-size: 19px; }

/* ---------------- Ledger entry (task/announcement card) ---------------- */
/* Signature element: a "ledger row" — a tab-notch on the left that carries
   status color, a mono-font reference id, and a right-aligned deadline column,
   echoing a gradebook page rather than a generic rounded card. */

.ledger {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ledger-row {
  background: var(--paper-raised);
  border: 1px solid var(--paper-line);
  border-left: 5px solid var(--slate);
  border-radius: var(--radius-sm);
  padding: 16px 18px;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 16px;
  align-items: start;
  box-shadow: var(--shadow-sm);
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.ledger-row:hover { box-shadow: var(--shadow); transform: translateY(-1px); }

.ledger-row--done { border-left-color: var(--sage); }
.ledger-row--overdue { border-left-color: var(--clay); }
.ledger-row--pending { border-left-color: var(--gold); }

@media (max-width: 640px) {
  .ledger-row { grid-template-columns: 1fr; }
}

.ledger-row__ref {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--ink-soft);
  background: var(--slate-soft);
  border-radius: 5px;
  padding: 3px 7px;
  white-space: nowrap;
  height: fit-content;
}

.ledger-row__body h3 {
  font-size: 16px;
  margin-bottom: 4px;
}

.ledger-row__body p {
  font-size: 13.5px;
  color: var(--ink-soft);
  margin: 0 0 8px;
  line-height: 1.5;
}

.ledger-row__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12px;
  color: var(--ink-soft);
  align-items: center;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 20px;
  font-size: 11.5px;
  font-weight: 600;
  font-family: var(--font-mono);
}

.tag--gold { background: var(--gold-soft); color: #8a5c22; }
.tag--sage { background: var(--sage-soft); color: var(--sage); }
.tag--clay { background: var(--clay-soft); color: var(--clay); }
.tag--slate { background: var(--slate-soft); color: var(--slate); }

.ledger-row__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
}

@media (max-width: 640px) {
  .ledger-row__actions { flex-direction: row; align-items: center; flex-wrap: wrap; }
}

.icon-btn {
  background: transparent;
  border: 1px solid var(--paper-line);
  border-radius: var(--radius-sm);
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  color: var(--ink-soft);
  font-size: 14px;
}
.icon-btn:hover { border-color: var(--slate); color: var(--slate); }
.icon-btn--danger:hover { border-color: var(--clay); color: var(--clay); }

.status-toggle {
  display: flex;
  gap: 6px;
}

.status-toggle button {
  border: 1px solid var(--paper-line);
  background: var(--paper-raised);
  padding: 7px 12px;
  border-radius: var(--radius-sm);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-soft);
}

.status-toggle button.is-selected.done {
  background: var(--sage-soft); color: var(--sage); border-color: var(--sage);
}
.status-toggle button.is-selected.pending {
  background: var(--clay-soft); color: var(--clay); border-color: var(--clay);
}

/* progress ring — signature element for completion stats */
.progress-ring {
  position: relative;
  width: 54px; height: 54px;
  flex-shrink: 0;
}
.progress-ring svg { transform: rotate(-90deg); }
.progress-ring circle {
  fill: none;
  stroke-width: 5;
}
.progress-ring .track { stroke: var(--paper-line); }
.progress-ring .fill { stroke: var(--sage); stroke-linecap: round; transition: stroke-dashoffset 0.4s ease; }
.progress-ring__label {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  color: var(--ink);
}

/* Roster list (who completed / who's pending) */
.roster {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 8px;
  margin-top: 10px;
}

.roster__item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--radius-sm);
  background: var(--paper);
  border: 1px solid var(--paper-line);
  font-size: 12.5px;
}

.roster__item .avatar { width: 24px; height: 24px; font-size: 10px; }

.roster__remark {
  font-size: 11px;
  color: var(--ink-soft);
  font-style: italic;
  margin-left: 32px;
  margin-top: -4px;
}

.details-toggle {
  background: none;
  border: none;
  color: var(--slate);
  font-size: 12.5px;
  font-weight: 600;
  padding: 0;
  margin-top: 8px;
}

/* ---------------- Query thread ---------------- */

.query-card {
  background: var(--paper-raised);
  border: 1px solid var(--paper-line);
  border-radius: var(--radius);
  padding: 16px 18px;
  margin-bottom: 12px;
}

.query-card__q {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.query-card__reply {
  display: flex;
  gap: 10px;
  background: var(--slate-soft);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
  margin-left: 44px;
}

.query-card__bubble p { margin: 2px 0 0; font-size: 13.5px; line-height: 1.5; }
.query-card__bubble .meta { font-size: 11px; color: var(--ink-soft); }

.reply-box {
  display: flex;
  gap: 8px;
  margin-top: 10px;
  margin-left: 44px;
}
.reply-box input {
  flex: 1;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--paper-line);
  font-family: var(--font-body);
  font-size: 13.5px;
}

/* ---------------- Empty state ---------------- */

.empty-state {
  text-align: center;
  padding: 50px 20px;
  color: var(--ink-soft);
  border: 1.5px dashed var(--paper-line);
  border-radius: var(--radius-lg);
}
.empty-state__icon { font-size: 30px; margin-bottom: 10px; }
.empty-state h3 { font-size: 16px; color: var(--ink); margin-bottom: 4px; }
.empty-state p { font-size: 13.5px; margin: 0; }

/* ---------------- Modal ---------------- */

.modal-backdrop {
  position: fixed; inset: 0;
  background: rgba(27,42,74,0.45);
  display: flex; align-items: center; justify-content: center;
  z-index: 100;
  padding: 20px;
}

.modal {
  background: var(--paper-raised);
  border-radius: var(--radius-lg);
  padding: 28px;
  width: 100%;
  max-width: 480px;
  box-shadow: var(--shadow-lg);
  max-height: 90vh;
  overflow-y: auto;
}

.modal h2 { font-size: 20px; margin-bottom: 18px; }

.modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

/* ---------------- Toasts ---------------- */

#toast-container {
  position: fixed;
  top: 18px; right: 18px;
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.toast {
  background: var(--ink);
  color: var(--paper);
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  font-size: 13.5px;
  display: flex;
  align-items: center;
  gap: 9px;
  box-shadow: var(--shadow-lg);
  opacity: 0;
  transform: translateX(20px);
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.toast--visible { opacity: 1; transform: translateX(0); }

.toast__dot { width: 7px; height: 7px; border-radius: 50%; background: var(--gold); flex-shrink: 0; }
.toast--success .toast__dot { background: var(--sage); }
.toast--error .toast__dot { background: var(--clay); }

/* ---------------- Loading ---------------- */

.spinner {
  width: 22px; height: 22px;
  border: 3px solid var(--paper-line);
  border-top-color: var(--slate);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  margin: 30px auto;
}

@keyframes spin { to { transform: rotate(360deg); } }

.page-loader {
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
