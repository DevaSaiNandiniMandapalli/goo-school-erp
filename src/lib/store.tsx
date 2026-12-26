import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { uid, nowStamp, todayISO } from "@/lib/utils";
import { CLASSES as CLASS_SEED, TEACHER_NAMES, FIRST, LAST } from "@/lib/schoolSeed";

/* ============ types ============ */

export type Role = "Super Admin" | "School Admin" | "Principal" | "Teacher" | "Student" | "Parent" | "Accountant";
export type Accent = "red" | "rose" | "orange";

export interface SchoolInfo { name: string; tagline: string; address: string; phone: string; email: string; principal: string; academicYear: string; }
export interface StaffRec { id: string; name: string; email: string; phone: string; department: string; designation: string; subjects: string[]; joinedAt: string; salary: number; status: "Active" | "On Leave"; empId?: string; qualification?: string; experience?: number; }
export interface ApplicationRec { id: string; name: string; gradeApplied: string; parentName: string; phone: string; stage: "Applied" | "Interview" | "Admitted" | "Rejected"; appliedOn: string; notes?: string; }
export interface StudentRec { id: string; admNo: string; name: string; gender: "Male" | "Female"; dob: string; classId: string; rollNo: number; parentName: string; parentPhone: string; address: string; status: "Active" | "Inactive"; joinedAt: string; }
export interface ClassRec { id: string; name: string; section: string; classTeacherId: string; subjects: string[]; }
export interface AttendanceRec { id: string; date: string; classId: string; studentId: string; status: "Present" | "Absent" | "Late"; }
export interface ExamRec { id: string; name: string; term: string; classId: string; date: string; maxMarks: number; status: "Upcoming" | "Completed"; }
export interface MarkRec { id: string; examId: string; studentId: string; subject: string; score: number; }
export interface FeeRec { id: string; studentId: string; term: string; amount: number; paid: number; method?: string; paidAt?: string; receiptNo?: string; }
export interface HomeworkRec { id: string; classId: string; subject: string; title: string; details: string; dueDate: string; assignedBy: string; submissions: string[]; }
export interface NoticeRec { id: string; title: string; body: string; audience: "All" | "Teachers" | "Students" | "Parents"; date: string; postedBy: string; }
export interface BookRec { id: string; title: string; author: string; category: string; copies: number; issued: { studentId: string; date: string }[]; }
export interface VehicleRec { id: string; number: string; route: string; driver: string; capacity: number; studentIds: string[]; }
export interface SlotRec { id: string; classId: string; day: string; period: number; subject: string; teacherId: string; }
export interface ActivityRec { id: string; type: string; message: string; actor: string; at: string; }
export interface UserRec { id: string; name: string; email: string; password: string; role: Role; phone?: string; staffId?: string; studentId?: string; }

export interface DB {
  school: SchoolInfo;
  users: UserRec[];
  staff: StaffRec[];
  students: StudentRec[];
  classes: ClassRec[];
  attendance: AttendanceRec[];
  exams: ExamRec[];
  marks: MarkRec[];
  fees: FeeRec[];
  homework: HomeworkRec[];
  notices: NoticeRec[];
  books: BookRec[];
  vehicles: VehicleRec[];
  timetable: SlotRec[];
  activities: ActivityRec[];
  applications: ApplicationRec[];
  settings: { accent: Accent; theme?: "dark" | "light"; lastReadAt?: string };
}

/* ============ role access ============ */

export const ALL_MODULES = [
  "/dashboard", "/platform", "/students", "/admissions", "/teachers", "/classes", "/attendance", "/timetable",
  "/exams", "/fees", "/homework", "/notices", "/library", "/transport", "/staff", "/reports", "/portal",
  "/profile", "/notifications", "/help", "/settings",
];

export const ROLE_ACCESS: Record<Role, string[]> = {
  "Super Admin": ALL_MODULES,
  "School Admin": ALL_MODULES,
  "Principal": ["/dashboard", "/students", "/admissions", "/teachers", "/classes", "/attendance", "/timetable", "/exams", "/fees", "/homework", "/notices", "/library", "/transport", "/reports", "/profile", "/notifications", "/help", "/settings"],
  "Teacher": ["/dashboard", "/students", "/attendance", "/homework", "/exams", "/timetable", "/notices", "/profile", "/notifications", "/help"],
  "Student": ["/portal", "/homework", "/timetable", "/notices", "/profile", "/notifications", "/help"],
  "Parent": ["/portal", "/fees", "/notices", "/profile", "/notifications", "/help"],
  "Accountant": ["/dashboard", "/students", "/fees", "/reports", "/notices", "/profile", "/notifications", "/help"],
};

export function defaultLanding(role: Role): string {
  return role === "Student" || role === "Parent" ? "/portal" : "/dashboard";
}

/* ============ demo seed ============ */

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function seed(): DB {
  const school: SchoolInfo = {
    name: "G∞ Solutions Smart School",
    tagline: "Innovate • Educate • Grow",
    address: "Plot 42, Tech Park Road, Hyderabad, India",
    phone: "+91 98765 43210",
    email: "office@gooschool.io",
    principal: "Dr. S. Balan",
    academicYear: "2026 – 2027",
  };

  // Staff
  const designations = ["Senior Teacher", "Teacher", "Head of Department", "Teacher", "Lab Instructor", "Teacher", "Teacher", "Senior Teacher", "Teacher", "Sports Coach"];
  const quals = ["M.Sc Mathematics", "M.A English", "M.Sc Physics", "M.Com", "B.Tech CSE", "M.A History", "M.Sc Chemistry", "M.A Political Science", "B.P.Ed", "M.Sc Biology"];
  const staff: StaffRec[] = TEACHER_NAMES.map(([name, dept, subj], i) => ({
    id: "stf" + (i + 1),
    empId: "EMP" + (101 + i),
    qualification: quals[i % quals.length],
    experience: 3 + ((i * 5) % 15),
    name: name as string,
    email: (name as string).split(" ")[0].toLowerCase() + "@gooschool.io",
    phone: "+91 9" + String(700000000 + i * 111111),
    department: dept as string,
    designation: designations[i],
    subjects: [subj as string],
    joinedAt: `20${18 + (i % 6)}-0${(i % 8) + 1}-1${i % 9}`,
    salary: 38000 + i * 2500,
    status: i === 6 ? "On Leave" : "Active",
  }));

  // Admissions pipeline
  const now = new Date();
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000).toISOString().slice(0, 10);
  const applications: ApplicationRec[] = [
    { id: "app1", name: "Ishita Verma", gradeApplied: "Class 6", parentName: "Rajesh Verma", phone: "+91 98480 11223", stage: "Interview", appliedOn: daysAgo(4), notes: "Entrance test scheduled" },
    { id: "app2", name: "Arjun Nair", gradeApplied: "Class 9", parentName: "Sunita Nair", phone: "+91 98480 44556", stage: "Applied", appliedOn: daysAgo(2) },
    { id: "app3", name: "Meera Krishnan", gradeApplied: "Class 6", parentName: "Anand Krishnan", phone: "+91 98480 77889", stage: "Admitted", appliedOn: daysAgo(9), notes: "Fee payment pending" },
    { id: "app4", name: "Kabir Singh", gradeApplied: "Class 9", parentName: "Harpreet Singh", phone: "+91 98480 33221", stage: "Applied", appliedOn: daysAgo(1) },
    { id: "app5", name: "Ananya Iyer", gradeApplied: "Class 6", parentName: "Lakshmi Iyer", phone: "+91 98480 66554", stage: "Rejected", appliedOn: daysAgo(14), notes: "Seats full for the term" },
    { id: "app6", name: "Vivaan Reddy", gradeApplied: "Class 9", parentName: "Prakash Reddy", phone: "+91 98480 90901", stage: "Interview", appliedOn: daysAgo(6) },
  ];

  // Classes
  const classes: ClassRec[] = CLASS_SEED.map((c, i) => ({
    id: c.id, name: c.name, section: c.section, subjects: [...c.subjects], classTeacherId: staff[i].id,
  }));

  // Students — 4 per class
  const students: StudentRec[] = [];
  let adm = 2301;
  CLASS_SEED.forEach((c, ci) => {
    for (let s = 0; s < 4; s++) {
      const name = FIRST[ci * 4 + s] + " " + LAST[(ci + s) % LAST.length];
      const g: "Male" | "Female" = s % 2 === 0 ? "Male" : "Female";
      students.push({
        id: `stu${ci}${s}`,
        admNo: "ADM" + adm++,
        name,
        gender: g,
        dob: `20${26 - (6 + ci)}-0${(s % 9) + 1}-1${s % 8}`,
        classId: c.id,
        rollNo: s + 1,
        parentName: (g === "Male" ? "Rajesh " : "Sunita ") + LAST[(ci + s) % LAST.length],
        parentPhone: "+91 8" + String(300000000 + ci * 77 + s * 5555),
        address: `${12 + ci * 4 + s}, Green Meadows, Hyderabad`,
        status: "Active",
        joinedAt: `202${3 + (s % 3)}-06-1${s}`,
      });
    }
  });

  // Attendance — last 6 weekdays
  const attendance: AttendanceRec[] = [];
  const today = new Date();
  for (let d = 0; d < 6; d++) {
    const dt = new Date(today.getTime() - d * 86400000);
    if (dt.getDay() === 0) continue;
    const date = dt.toISOString().slice(0, 10);
    students.forEach((st, si) => {
      const r = ((si * 7 + d * 13) % 25);
      attendance.push({ id: uid("att"), date, classId: st.classId, studentId: st.id, status: r < 2 ? "Absent" : r < 3 ? "Late" : "Present" });
    });
  }

  // Exams + marks
  const exams: ExamRec[] = [
    { id: "ex1", name: "Unit Test 1", term: "Term 1", classId: "c10a", date: "2026-09-12", maxMarks: 50, status: "Completed" },
    { id: "ex2", name: "Mid Term", term: "Term 1", classId: "c10a", date: "2026-11-20", maxMarks: 100, status: "Completed" },
    { id: "ex3", name: "Mid Term", term: "Term 1", classId: "c9a", date: "2026-11-21", maxMarks: 100, status: "Completed" },
    { id: "ex4", name: "Final Term", term: "Term 3", classId: "c10a", date: "2027-03-15", maxMarks: 100, status: "Upcoming" },
    { id: "ex5", name: "Unit Test 2", term: "Term 2", classId: "c8a", date: "2027-01-20", maxMarks: 50, status: "Upcoming" },
  ];
  const marks: MarkRec[] = [];
  for (const ex of exams.filter((e) => e.status === "Completed")) {
    const cls = classes.find((c) => c.id === ex.classId)!;
    students.filter((s) => s.classId === ex.classId).forEach((s) => {
      cls.subjects.forEach((sub, xi) => {
        marks.push({ id: uid("mk"), examId: ex.id, studentId: s.id, subject: sub, score: Math.min(ex.maxMarks, 38 + ((s.rollNo * 13 + xi * 29) % Math.round(ex.maxMarks * 0.62))) });
      });
    });
  }

  // Fees
  const fees: FeeRec[] = [];
  students.forEach((s, i) => {
    fees.push({ id: uid("fee"), studentId: s.id, term: "Term 1", amount: 12000, paid: 12000, method: "Online", paidAt: "2026-06-14", receiptNo: "RCPT-" + (5100 + i) });
    if (i % 3 === 0) fees.push({ id: uid("fee"), studentId: s.id, term: "Term 2", amount: 12000, paid: 6000, method: "Online", paidAt: "2026-10-08", receiptNo: "RCPT-" + (5200 + i) });
    else if (i % 3 === 1) fees.push({ id: uid("fee"), studentId: s.id, term: "Term 2", amount: 12000, paid: 0 });
  });

  // Homework
  const homework: HomeworkRec[] = [
    { id: uid("hw"), classId: "c10a", subject: "Mathematics", title: "Quadratic equations — exercise 4.2", details: "Solve all problems in exercise 4.2, show every step.", dueDate: "2026-12-28", assignedBy: "Anita Sharma", submissions: ["stu60", "stu62"] },
    { id: uid("hw"), classId: "c10a", subject: "Physics", title: "Light — reflection ray diagrams", details: "Draw ray diagrams for concave mirrors: object at C, F and beyond C.", dueDate: "2026-12-29", assignedBy: "Rakesh Verma", submissions: ["stu60"] },
    { id: uid("hw"), classId: "c9a", subject: "English", title: "Letter to the editor", details: "Write a 150-word letter on road safety in your area.", dueDate: "2026-12-27", assignedBy: "Kavita Reddy", submissions: ["stu40"] },
    { id: uid("hw"), classId: "c8a", subject: "Science", title: "Cell structure worksheet", details: "Complete the labelled plant & animal cell worksheet.", dueDate: "2027-01-05", assignedBy: "Meena Gupta", submissions: [] },
  ];

  // Notices
  const notices: NoticeRec[] = [
    { id: uid("nt"), title: "Annual Sports Day — January 15", body: "All students must report to the main ground at 8:00 AM in house uniform. Parents are welcome.", audience: "All", date: "2026-12-20", postedBy: "School Admin" },
    { id: uid("nt"), title: "Final Term exam schedule published", body: "The Final Term timetable is now available under Examinations. Hall tickets will be issued in February.", audience: "Students", date: "2026-12-18", postedBy: "Exam Cell" },
    { id: uid("nt"), title: "Term 2 fee payment reminder", body: "Kindly clear Term 2 fees before January 10 to avoid a late fee of ₹200.", audience: "Parents", date: "2026-12-15", postedBy: "Accounts Office" },
    { id: uid("nt"), title: "Staff meeting — curriculum review", body: "All teaching staff to attend the curriculum review in the conference room, Saturday 3:30 PM.", audience: "Teachers", date: "2026-12-14", postedBy: "Principal" },
  ];

  // Library
  const books: BookRec[] = [
    { id: uid("bk"), title: "Wings of Fire", author: "A.P.J. Abdul Kalam", category: "Biography", copies: 6, issued: [{ studentId: "stu00", date: "2026-12-10" }] },
    { id: uid("bk"), title: "NCERT Mathematics X", author: "NCERT", category: "Textbook", copies: 30, issued: [] },
    { id: uid("bk"), title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", copies: 4, issued: [{ studentId: "stu20", date: "2026-12-12" }, { studentId: "stu41", date: "2026-12-11" }] },
    { id: uid("bk"), title: "Malgudi Days", author: "R.K. Narayan", category: "Fiction", copies: 8, issued: [] },
    { id: uid("bk"), title: "The Young Scientist Encyclopedia", author: "World Book", category: "Reference", copies: 3, issued: [] },
    { id: uid("bk"), title: "NCERT Science IX", author: "NCERT", category: "Textbook", copies: 25, issued: [] },
  ];

  // Transport
  const vehicles: VehicleRec[] = [
    { id: uid("vh"), number: "TS 09 EF 1234", route: "Route 1 — Gachibowli", driver: "M. Salman", capacity: 32, studentIds: ["stu00", "stu01", "stu20"] },
    { id: uid("vh"), number: "TS 09 GH 5678", route: "Route 2 — Kondapur", driver: "P. Ravi", capacity: 32, studentIds: ["stu40", "stu41"] },
    { id: uid("vh"), number: "TS 10 JK 9012", route: "Route 3 — Madhapur", driver: "K. Mahesh", capacity: 28, studentIds: ["stu60"] },
  ];

  // Timetable — per class, Mon–Sat, 6 periods
  const timetable: SlotRec[] = [];
  classes.forEach((c) => {
    DAYS.forEach((day, di) => {
      for (let p = 1; p <= 6; p++) {
        const subject = c.subjects[(di + p) % c.subjects.length];
        const teacher = staff.find((t) => t.subjects.includes(subject)) ?? staff[0];
        timetable.push({ id: uid("sl"), classId: c.id, day, period: p, subject, teacherId: teacher.id });
      }
    });
  });

  const activities: ActivityRec[] = [
    { id: uid("ac"), type: "attendance", message: "Attendance marked for Class 10 A", actor: "Anita Sharma", at: nowStampP(-40) },
    { id: uid("ac"), type: "fee", message: "Fee payment received — ₹6,000 (Term 2)", actor: "Accounts Office", at: nowStampP(-90) },
    { id: uid("ac"), type: "exam", message: "Mid Term marks published for Class 10 A", actor: "Exam Cell", at: nowStampP(-220) },
    { id: uid("ac"), type: "notice", message: "Notice posted: Annual Sports Day — January 15", actor: "School Admin", at: nowStampP(-300) },
    { id: uid("ac"), type: "library", message: "Book issued: Wings of Fire to Aarav Sharma", actor: "Library", at: nowStampP(-420) },
    { id: uid("ac"), type: "student", message: "New admission: Sneha Das joined Class 10 A", actor: "Admin Office", at: nowStampP(-500) },
  ];

  const users: UserRec[] = [
    { id: "u1", name: "Ravi Kulkarni", email: "super@gooschool.io", password: "Super@123", role: "Super Admin" },
    { id: "u2", name: "Lata Menon", email: "admin@gooschool.io", password: "Admin@123", role: "School Admin" },
    { id: "u3", name: "Dr. S. Balan", email: "principal@gooschool.io", password: "Principal@123", role: "Principal" },
    { id: "u4", name: "Anita Sharma", email: "teacher@gooschool.io", password: "Teacher@123", role: "Teacher", staffId: staff[0].id },
    { id: "u5", name: "Aarav Sharma", email: "student@gooschool.io", password: "Student@123", role: "Student", studentId: "stu00" },
    { id: "u6", name: "Rajesh Sharma", email: "parent@gooschool.io", password: "Parent@123", role: "Parent", studentId: "stu00" },
    { id: "u7", name: "Nandita Roy", email: "accountant@gooschool.io", password: "Account@123", role: "Accountant" },
  ];

  return { school, users, staff, students, classes, attendance, exams, marks, fees, homework, notices, applications, books, vehicles, timetable, activities, settings: { accent: "red" } };
}

function nowStampP(minsAgo: number): string {
  const d = new Date(Date.now() + minsAgo * 60000);
  const p = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
}

/* ============ store ============ */

const ACCENTS: Record<Accent, [string, string, string]> = {
  red: ["#f20d18", "#ff4d55", "#2a0a0e"],
  rose: ["#f43f5e", "#fb7185", "#2a0a12"],
  orange: ["#f97316", "#fb923c", "#2a1508"],
};

const DB_KEY = "erp-db-v1";
const SESSION_KEY = "erp-session-v1";

function load(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DB;
      if (parsed && parsed.users && parsed.students) {
        parsed.applications = parsed.applications ?? seed().applications;
        parsed.settings = { ...parsed.settings };
        return parsed;
      }
    }
  } catch { /* ignore */ }
  return seed();
}

interface StoreCtx {
  ready: boolean;
  db: DB;
  user: UserRec | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  can: (path: string) => boolean;
  setAccent: (a: Accent) => void;
  theme: "dark" | "light";
  setTheme: (t: "dark" | "light") => void;
  update: (fn: (d: DB) => void, activity?: { type: string; message: string }) => void;
  resetDemo: () => void;
}

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDb(load());
    try { setUserId(localStorage.getItem(SESSION_KEY)); } catch { /* ignore */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!db) return;
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { /* ignore */ }
    const [brand, strong, soft] = ACCENTS[db.settings.accent];
    const r = document.documentElement.style;
    r.setProperty("--brand", brand);
    r.setProperty("--brand-strong", strong);
    r.setProperty("--brand-soft", soft);
    r.setProperty("--accent", strong);
    document.documentElement.classList.toggle("light", db.settings.theme === "light");
  }, [db]);

  const user = db?.users.find((u) => u.id === userId) ?? null;

  function update(fn: (d: DB) => void, activity?: { type: string; message: string }) {
    setDb((prev) => {
      if (!prev) return prev;
      const next: DB = JSON.parse(JSON.stringify(prev));
      fn(next);
      if (activity) {
        next.activities.unshift({ id: uid("ac"), type: activity.type, message: activity.message, actor: user?.name ?? "System", at: nowStamp() });
        next.activities = next.activities.slice(0, 40);
      }
      return next;
    });
  }

  function login(email: string, password: string): { ok: boolean; error?: string } {
    if (!db) return { ok: false, error: "Store is still loading. Please try again." };
    const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || u.password !== password) return { ok: false, error: "Invalid email or password." };
    try { localStorage.setItem(SESSION_KEY, u.id); } catch { /* ignore */ }
    setUserId(u.id);
    return { ok: true };
  }

  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
    setUserId(null);
  }

  function can(path: string): boolean {
    if (!user) return false;
    return ROLE_ACCESS[user.role].includes(path);
  }

  function resetDemo() {
    const fresh = seed();
    setDb(fresh);
    try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
    setUserId(null);
  }

  if (!ready || !db) {
    return <div className="min-h-screen bg-background" />;
  }

  return <Ctx.Provider value={{ ready, db, user, login, logout, can, setAccent: (a) => update((d) => { d.settings.accent = a; }), theme: db.settings.theme === "light" ? "light" : "dark", setTheme: (t) => update((d) => { d.settings.theme = t; }), update, resetDemo }}>{children}</Ctx.Provider>;
}

export function useStore(): StoreCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside provider");
  return v;
}