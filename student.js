// ============================================================
// TEACHER DASHBOARD LOGIC (teacher.html)
// ============================================================

let currentUser = null;
let allStudents = [];      // [{uid, name, email}]
let allTasks = [];         // cached task docs
let submissionsByTask = {}; // { taskId: { studentUid: {status, remark, updatedAt} } }
let currentView = "tasks";

// ---------------- Auth guard + boot ----------------
requireAuth(async (user) => {
  const profile = await getUserProfile(user.uid);
  if (!profile || profile.role !== "teacher") {
    showToast("This account isn't registered as a teacher.", "error");
    await auth.signOut();
    goTo("index.html");
    return;
  }
  currentUser = profile;
  document.getElementById("user-name").textContent = profile.name || profile.email;
  document.getElementById("user-avatar").textContent = initials(profile.name || profile.email);

  await loadStudentRoster();
  listenToTasks();
  listenToAnnouncements();
  listenToQueries();
});

document.getElementById("logout-btn").addEventListener("click", async () => {
  await auth.signOut();
  sessionStorage.clear();
  goTo("index.html");
});

// ---------------- Sidebar nav ----------------
document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

function switchView(view) {
  currentView = view;
  document.querySelectorAll(".nav-item[data-view]").forEach((b) =>
    b.classList.toggle("active", b.dataset.view === view)
  );
  ["tasks", "announcements", "queries"].forEach((v) =>
    document.getElementById(`view-${v}`).classList.toggle("hidden", v !== view)
  );

  const titles = {
    tasks: ["Tasks", "Create, track, and manage your class's work."],
    announcements: ["Announcements", "Broadcast updates to every student instantly."],
    queries: ["Student Queries", "Answer questions students asked about specific tasks."]
  };
  document.getElementById("page-title").textContent = titles[view][0];
  document.getElementById("page-subtitle").textContent = titles[view][1];

  const primaryBtn = document.getElementById("primary-action");
  primaryBtn.classList.toggle("hidden", view === "queries");
  primaryBtn.textContent = view === "announcements" ? "+ New Announcement" : "+ New Task";

  closeSidebarMobile();
}

document.getElementById("primary-action").addEventListener("click", () => {
  if (currentView === "announcements") openAnnouncementModal();
  else openTaskModal();
});

// ---------------- Mobile sidebar ----------------
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("sidebar-overlay");
document.getElementById("menu-toggle").addEventListener("click", () => {
  sidebar.classList.add("open");
  overlay.classList.add("show");
});
overlay.addEventListener("click", closeSidebarMobile);
function closeSidebarMobile() {
  sidebar.classList.remove("open");
  overlay.classList.remove("show");
}

// ---------------- Load students (for roster + stats) ----------------
async function loadStudentRoster() {
  const snap = await db.collection("users").where("role", "==", "student").get();
  allStudents = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
}

// ============================================================
// TASKS
// ============================================================

function listenToTasks() {
  db.collection("tasks").orderBy("deadline", "asc").onSnapshot(
    (snap) => {
      allTasks = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      listenToAllSubmissions();
      renderTasks();
    },
    (err) => {
      console.error(err);
      showToast("Couldn't load tasks — check your Firestore rules.", "error");
    }
  );
}

let submissionUnsubscribers = [];
function listenToAllSubmissions() {
  // Re-subscribe per-task submission listeners whenever the task list changes
  submissionUnsubscribers.forEach((unsub) => unsub());
  submissionUnsubscribers = [];

  allTasks.forEach((task) => {
    const unsub = db.collection("submissions").where("taskId", "==", task.id).onSnapshot((snap) => {
      submissionsByTask[task.id] = {};
      snap.docs.forEach((d) => {
        const data = d.data();
        submissionsByTask[task.id][data.studentId] = data;
      });
      renderTasks();
    });
    submissionUnsubscribers.push(unsub);
  });
}

function renderTasks() {
  const listEl = document.getElementById("task-list");
  const statsEl = document.getElementById("task-stats");

  // ---- Stats ----
  const totalTasks = allTasks.length;
  const totalStudents = allStudents.length;
  let totalCompletions = 0;
  let totalPossible = 0;
  allTasks.forEach((t) => {
    const subs = submissionsByTask[t.id] || {};
    totalCompletions += Object.values(subs).filter((s) => s.status === "completed").length;
    totalPossible += totalStudents;
  });
  const completionRate = totalPossible ? Math.round((totalCompletions / totalPossible) * 100) : 0;
  const overdueCount = allTasks.filter((t) => isOverdue(t.deadline)).length;

  statsEl.innerHTML = `
    <div class="stat-card stat-card--slate"><div class="stat-card__label">Active Tasks</div><div class="stat-card__value">${totalTasks}</div></div>
    <div class="stat-card stat-card--gold"><div class="stat-card__label">Students</div><div class="stat-card__value">${totalStudents}</div></div>
    <div class="stat-card stat-card--sage"><div class="stat-card__label">Completion Rate</div><div class="stat-card__value">${completionRate}%</div></div>
    <div class="stat-card stat-card--clay"><div class="stat-card__label">Overdue</div><div class="stat-card__value">${overdueCount}</div></div>
  `;

  // ---- List ----
  if (!allTasks.length) {
    listEl.innerHTML = emptyState("📋", "No tasks yet", "Create your first task to get the class moving.");
    return;
  }

  listEl.innerHTML = allTasks.map((task) => taskRowHTML(task)).join("");
}

function taskRowHTML(task) {
  const subs = submissionsByTask[task.id] || {};
  const completed = allStudents.filter((s) => subs[s.uid]?.status === "completed");
  const notCompleted = allStudents.filter((s) => subs[s.uid]?.status !== "completed");
  const total = allStudents.length || 1;
  const pct = Math.round((completed.length / total) * 100);
  const circumference = 2 * Math.PI * 22;
  const offset = circumference - (pct / 100) * circumference;

  const overdue = isOverdue(task.deadline);
  const rowClass = overdue ? "ledger-row--overdue" : pct === 100 && allStudents.length ? "ledger-row--done" : "ledger-row--pending";

  return `
  <div class="ledger-row ${rowClass}" data-task-id="${task.id}">
    <div class="progress-ring">
      <svg width="54" height="54" viewBox="0 0 54 54">
        <circle class="track" cx="27" cy="27" r="22"></circle>
        <circle class="fill" cx="27" cy="27" r="22" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"></circle>
      </svg>
      <div class="progress-ring__label">${pct}%</div>
    </div>

    <div class="ledger-row__body">
      <h3>${escapeHTML(task.title)}</h3>
      <p>${escapeHTML(task.description || "No description provided.")}</p>
      <div class="ledger-row__meta">
        <span class="tag ${overdue ? "tag--clay" : "tag--gold"}">⏰ Due ${formatDate(task.deadline)}</span>
        <span class="tag tag--sage">${completed.length} completed</span>
        <span class="tag tag--clay">${notCompleted.length} pending</span>
      </div>
      <button class="details-toggle" data-toggle-roster="${task.id}">View student progress ▾</button>
      <div class="roster-panel hidden" id="roster-${task.id}">
        ${rosterHTML(completed, notCompleted, subs)}
      </div>
    </div>

    <div class="ledger-row__actions">
      <button class="icon-btn" title="Edit task" data-edit-task="${task.id}">✎</button>
      <button class="icon-btn icon-btn--danger" title="Delete task" data-delete-task="${task.id}">🗑</button>
    </div>
  </div>`;
}

function rosterHTML(completed, notCompleted, subs) {
  if (!completed.length && !notCompleted.length) {
    return `<p style="font-size:12.5px;color:var(--ink-soft);margin-top:10px;">No students registered yet.</p>`;
  }
  const item = (s, done) => {
    const remark = subs[s.uid]?.remark;
    return `
      <div>
        <div class="roster__item">
          <span class="avatar" style="background:${done ? "var(--sage)" : "var(--clay)"}">${initials(s.name)}</span>
          <span>${escapeHTML(s.name)}</span>
        </div>
        ${remark ? `<div class="roster__remark">"${escapeHTML(remark)}"</div>` : ""}
      </div>`;
  };
  return `<div class="roster">
    ${completed.map((s) => item(s, true)).join("")}
    ${notCompleted.map((s) => item(s, false)).join("")}
  </div>`;
}

// Delegate clicks for roster toggle / edit / delete (list re-renders often, so use delegation)
document.getElementById("task-list").addEventListener("click", (e) => {
  const rosterBtn = e.target.closest("[data-toggle-roster]");
  if (rosterBtn) {
    const panel = document.getElementById(`roster-${rosterBtn.dataset.toggleRoster}`);
    const isHidden = panel.classList.toggle("hidden");
    rosterBtn.textContent = isHidden ? "View student progress ▾" : "Hide student progress ▴";
    return;
  }
  const editBtn = e.target.closest("[data-edit-task]");
  if (editBtn) return openTaskModal(editBtn.dataset.editTask);

  const delBtn = e.target.closest("[data-delete-task]");
  if (delBtn) return deleteTask(delBtn.dataset.deleteTask);
});

function emptyState(icon, title, sub) {
  return `<div class="empty-state">
    <div class="empty-state__icon">${icon}</div>
    <h3>${title}</h3>
    <p>${sub}</p>
  </div>`;
}

// ---- Task modal ----
const taskModal = document.getElementById("task-modal");
function openTaskModal(taskId) {
  const form = document.getElementById("task-form");
  form.reset();
  document.getElementById("task-id").value = taskId || "";
  document.getElementById("task-modal-title").textContent = taskId ? "Edit Task" : "New Task";

  if (taskId) {
    const task = allTasks.find((t) => t.id === taskId);
    if (task) {
      document.getElementById("task-title").value = task.title;
      document.getElementById("task-description").value = task.description || "";
      const d = task.deadline.toDate ? task.deadline.toDate() : new Date(task.deadline);
      document.getElementById("task-deadline").value = toLocalInputValue(d);
    }
  }
  taskModal.classList.remove("hidden");
}
function closeTaskModal() { taskModal.classList.add("hidden"); }
document.getElementById("task-cancel").addEventListener("click", closeTaskModal);
taskModal.addEventListener("click", (e) => { if (e.target === taskModal) closeTaskModal(); });

function toLocalInputValue(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

document.getElementById("task-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("task-id").value;
  const title = document.getElementById("task-title").value.trim();
  const description = document.getElementById("task-description").value.trim();
  const deadlineVal = document.getElementById("task-deadline").value;
  const submitBtn = document.getElementById("task-submit");

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving…";

  try {
    const payload = {
      title,
      description,
      deadline: firebase.firestore.Timestamp.fromDate(new Date(deadlineVal)),
      createdBy: currentUser.uid,
      createdByName: currentUser.name
    };

    if (id) {
      await db.collection("tasks").doc(id).update(payload);
      showToast("Task updated.", "success");
    } else {
      payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      await db.collection("tasks").add(payload);
      showToast("Task created.", "success");
    }
    closeTaskModal();
  } catch (err) {
    console.error(err);
    showToast("Couldn't save the task. Please try again.", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Save Task";
  }
});

async function deleteTask(id) {
  if (!confirmAction("Delete this task? Student submissions for it will also be removed. This can't be undone.")) return;
  try {
    const subsSnap = await db.collection("submissions").where("taskId", "==", id).get();
    const batch = db.batch();
    subsSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(db.collection("tasks").doc(id));
    await batch.commit();
    showToast("Task deleted.", "success");
  } catch (err) {
    console.error(err);
    showToast("Couldn't delete the task.", "error");
  }
}

// ============================================================
// ANNOUNCEMENTS
// ============================================================

function listenToAnnouncements() {
  db.collection("announcements").orderBy("createdAt", "desc").onSnapshot((snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderAnnouncements(list);
  });
}

function renderAnnouncements(list) {
  const el = document.getElementById("announcement-list");
  if (!list.length) {
    el.innerHTML = emptyState("📣", "No announcements yet", "Post one to notify every student immediately.");
    return;
  }
  el.innerHTML = list
    .map(
      (a) => `
    <div class="ledger-row" style="grid-template-columns:1fr auto;">
      <div class="ledger-row__body">
        <h3>${escapeHTML(a.title)}</h3>
        <p>${escapeHTML(a.body)}</p>
        <div class="ledger-row__meta">
          <span class="tag tag--slate">🗓 ${formatDate(a.createdAt)}</span>
          <span class="tag tag--gold">${escapeHTML(a.createdByName || "Teacher")}</span>
        </div>
      </div>
      <div class="ledger-row__actions">
        <button class="icon-btn icon-btn--danger" title="Delete" data-delete-announcement="${a.id}">🗑</button>
      </div>
    </div>`
    )
    .join("");
}

document.getElementById("announcement-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-delete-announcement]");
  if (!btn) return;
  if (!confirmAction("Delete this announcement?")) return;
  await db.collection("announcements").doc(btn.dataset.deleteAnnouncement).delete();
  showToast("Announcement deleted.", "success");
});

const announcementModal = document.getElementById("announcement-modal");
function openAnnouncementModal() { announcementModal.classList.remove("hidden"); }
function closeAnnouncementModal() {
  announcementModal.classList.add("hidden");
  document.getElementById("announcement-form").reset();
}
document.getElementById("announcement-cancel").addEventListener("click", closeAnnouncementModal);
announcementModal.addEventListener("click", (e) => { if (e.target === announcementModal) closeAnnouncementModal(); });

document.getElementById("announcement-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("announcement-title").value.trim();
  const body = document.getElementById("announcement-body").value.trim();
  try {
    await db.collection("announcements").add({
      title,
      body,
      createdBy: currentUser.uid,
      createdByName: currentUser.name,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    showToast("Announcement posted.", "success");
    closeAnnouncementModal();
  } catch (err) {
    console.error(err);
    showToast("Couldn't post the announcement.", "error");
  }
});

// ============================================================
// QUERIES
// ============================================================

function listenToQueries() {
  db.collection("queries").orderBy("createdAt", "desc").onSnapshot((snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderQueries(list);
    updateQueryBadge(list);
  });
}

function updateQueryBadge(list) {
  const unanswered = list.filter((q) => !q.reply).length;
  const badge = document.getElementById("bell-badge");
  const navBadge = document.getElementById("query-nav-badge");
  if (unanswered > 0) {
    badge.textContent = unanswered;
    badge.classList.remove("hidden");
    navBadge.innerHTML = `<span class="tag tag--clay" style="margin-left:6px;">${unanswered}</span>`;
  } else {
    badge.classList.add("hidden");
    navBadge.innerHTML = "";
  }
}

function renderQueries(list) {
  const el = document.getElementById("query-list");
  if (!list.length) {
    el.innerHTML = emptyState("💬", "No questions yet", "Student questions about tasks will show up here.");
    return;
  }
  el.innerHTML = list
    .map(
      (q) => `
    <div class="query-card">
      <div class="query-card__q">
        <span class="avatar">${initials(q.studentName)}</span>
        <div class="query-card__bubble">
          <div class="meta">${escapeHTML(q.studentName)} · on <strong>${escapeHTML(q.taskTitle || "General")}</strong> · ${formatDate(q.createdAt)}</div>
          <p>${escapeHTML(q.question)}</p>
        </div>
      </div>
      ${
        q.reply
          ? `<div class="query-card__reply">
              <span class="avatar" style="background:var(--slate)">${initials(currentUser?.name)}</span>
              <div class="query-card__bubble">
                <div class="meta">You replied · ${formatDate(q.repliedAt)}</div>
                <p>${escapeHTML(q.reply)}</p>
              </div>
            </div>`
          : `<div class="reply-box">
              <input type="text" placeholder="Write a reply…" data-reply-input="${q.id}" />
              <button class="btn btn-gold btn-sm" data-reply-send="${q.id}">Reply</button>
            </div>`
      }
    </div>`
    )
    .join("");
}

document.getElementById("query-list").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-reply-send]");
  if (!btn) return;
  const id = btn.dataset.replySend;
  const input = document.querySelector(`[data-reply-input="${id}"]`);
  const reply = input.value.trim();
  if (!reply) return;

  btn.disabled = true;
  try {
    await db.collection("queries").doc(id).update({
      reply,
      repliedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    showToast("Reply sent.", "success");
  } catch (err) {
    console.error(err);
    showToast("Couldn't send the reply.", "error");
    btn.disabled = false;
  }
});

document.getElementById("bell").addEventListener("click", () => switchView("queries"));
