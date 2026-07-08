# The Ledger — Student Task Manager

A lightweight, real-time task and announcement manager for a classroom, built
with plain HTML, CSS, and JavaScript on the front end and **Firebase**
(Authentication + Firestore) on the back end. No build step, no framework —
just static files you can open locally or host anywhere.

Two roles, one app:

- **Teacher** — create/edit/delete tasks, post announcements, see who has
  completed each task and who hasn't, and reply to student questions.
- **Student** — view tasks and announcements, mark tasks complete/incomplete,
  leave a remark, ask a question about any task, and get notified the moment
  something new is posted.

---

## 1. Project structure

```
student-task-manager/
├── index.html            # Login / sign-up page
├── teacher.html           # Teacher dashboard
├── student.html            # Student dashboard
├── css/
│   └── style.css           # Single shared stylesheet (responsive)
├── js/
│   ├── firebase-config.js    # ← put your Firebase project keys here
│   ├── utils.js              # shared helpers (dates, toasts, auth guard…)
│   ├── auth.js                # login / signup logic
│   ├── teacher.js             # teacher dashboard logic
│   └── student.js             # student dashboard logic
├── firestore.rules          # security rules (role-based access)
├── firestore.indexes.json    # composite indexes the app's queries need
├── .gitignore
└── README.md
```

No `package.json`, no bundler — Firebase is loaded from Google's CDN via
`<script>` tags in each HTML file, so there's nothing to `npm install` to run
the app itself.

---

## 2. Create your Firebase project

1. Go to the [Firebase Console](https://console.firebase.google.com) and
   click **Add project** (the free "Spark" plan is enough).
2. Once created, go to **Project settings → General**, scroll to
   "Your apps", and click the **Web** icon (`</>`) to register a new web app.
   You don't need Firebase Hosting for this step — just registering the app.
3. Firebase will show you a `firebaseConfig` object. Copy it.
4. In this project, open **`js/firebase-config.js`** and paste your values in:

   ```js
   const firebaseConfig = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```

5. Also set a private **teacher access code** in the same file:

   ```js
   const TEACHER_ACCESS_CODE = "TEACH-2026";
   ```

   Anyone signing up who selects "Teacher" must enter this code. Change it to
   something only you/your staff know. (See "Security notes" below — this is
   a light deterrent, not a substitute for the Firestore rules.)

### Enable Authentication

- In the Firebase Console: **Build → Authentication → Get started**.
- Under **Sign-in method**, enable **Email/Password**.

### Create the Firestore database

- In the Firebase Console: **Build → Firestore Database → Create database**.
- Choose **Start in production mode** (we'll paste our own rules next).
- Pick a location close to you and click **Enable**.

### Apply the security rules

- Go to **Firestore Database → Rules**.
- Delete the default contents and paste in everything from
  **`firestore.rules`** in this project, then click **Publish**.

  These rules make sure:
  - Only teachers can create/edit/delete tasks and announcements.
  - Students can only read and write their *own* task-completion records.
  - Students can only see and reply within their *own* question threads;
    teachers can see and reply to everyone's.
  - A user can never grant themselves the "teacher" role by editing their own
    profile after signup.

### Composite indexes

The app makes two queries that need composite indexes (one submissions
lookup and one for "my questions" sorted by date). The easiest way to create
them:

1. Just start using the app — the first time a query needs an index,
   Firestore will throw an error in the browser console **with a direct
   link** that creates the exact index for you. Click it, wait a minute for
   it to build, and reload.
2. Or, if you have the [Firebase CLI](https://firebase.google.com/docs/cli)
   installed, run `firebase deploy --only firestore:indexes` from this
   folder — it will read `firestore.indexes.json` automatically.

---

## 3. Run it locally on Windows

Because the app uses Firebase Authentication, it needs to be served over
`http://` (not opened directly as a `file://` path, which some browsers
block for security reasons). Pick whichever of these is easiest for you:

### Option A — VS Code "Live Server" extension (easiest, no installs beyond VS Code)

1. Install [Visual Studio Code](https://code.visualstudio.com/).
2. Install the **Live Server** extension (by Ritwick Dey) from the
   Extensions panel.
3. Open this project folder in VS Code.
4. Right-click `index.html` → **Open with Live Server**.
5. Your browser opens automatically at something like
   `http://127.0.0.1:5500/index.html`.

### Option B — Python (if you have Python installed)

Open **PowerShell** or **Command Prompt** in the project folder and run:

```powershell
python -m http.server 5500
```

Then visit `http://localhost:5500` in your browser.

### Option C — Node.js `http-server`

```powershell
npx http-server -p 5500
```

Then visit `http://localhost:5500`.

> Whichever option you use, make sure you're browsing to a `localhost` /
> `127.0.0.1` URL, not a `file:///C:/...` path.

---

## 4. Try it out

1. Open the app and click **Create account**.
2. Sign up once as a **Teacher** (enter your teacher access code) and once
   more, in a private/incognito window, as a **Student**.
3. As the teacher: create a task with a deadline, post an announcement.
4. As the student: refresh — the new task/announcement appears immediately
   (Firestore's real-time listeners keep both dashboards in sync), and a
   notification toast + bell badge shows up for anything new.
5. Mark the task complete, leave a remark, and ask a question from the task
   card.
6. Back on the teacher dashboard, expand the task's **"View student
   progress"** to see the roster of who's done and who isn't, and answer the
   question from the **Student Queries** tab.

---

## 5. Deploying (optional)

This is a static site, so it can be hosted anywhere that serves static
files — Firebase Hosting, Netlify, Vercel, GitHub Pages, etc. Firebase
Hosting is the simplest pairing since it's the same project:

```powershell
npm install -g firebase-tools
firebase login
firebase init hosting   # choose this folder as the public directory
firebase deploy
```

---

## 6. Data model (Firestore collections)

| Collection      | Document shape (fields)                                                                 |
|------------------|-------------------------------------------------------------------------------------------|
| `users`          | `name, email, role ("teacher" \| "student"), createdAt`                                  |
| `tasks`          | `title, description, deadline (Timestamp), createdBy, createdByName, createdAt`          |
| `announcements`  | `title, body, createdBy, createdByName, createdAt`                                        |
| `submissions`    | doc id `{taskId}_{studentId}` → `taskId, studentId, studentName, status, remark, updatedAt` |
| `queries`        | `taskId, taskTitle, studentId, studentName, question, reply, createdAt, repliedAt`         |

---

## 7. Security notes

- The **teacher access code** in `firebase-config.js` is a simple deterrent
  against random visitors signing up as a teacher — it's checked client-side
  at signup. The *real* enforcement is in `firestore.rules`, which is what
  actually stops a student account from writing to tasks/announcements or
  from escalating their own role, no matter what the client sends.
- Before putting this in front of real students, change the default
  `TEACHER_ACCESS_CODE` and consider rotating it periodically.
- Firestore rules in this repo assume every signed-in user has a matching
  `users/{uid}` document (created automatically at signup) — don't create
  users directly in the Firebase Console's Authentication tab without also
  adding their Firestore profile, or their role checks will fail.

---

## 8. Tech stack

- HTML5 / CSS3 (no framework, no build step)
- Vanilla JavaScript (ES6+)
- [Firebase Authentication](https://firebase.google.com/docs/auth) (Email/Password)
- [Cloud Firestore](https://firebase.google.com/docs/firestore) (real-time database)
- Google Fonts: Fraunces, Work Sans, JetBrains Mono

## License

Free to use and adapt for your classroom or coursework.
