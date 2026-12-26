import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useStore, defaultLanding } from "@/lib/store";
import { AppLayout } from "@/components/layout/AppLayout";
import { LoadingBlock } from "@/components/ui";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Dashboard from "@/pages/Dashboard";
import Students from "@/pages/modules/Students";
import Teachers from "@/pages/modules/Teachers";
import Classes from "@/pages/modules/Classes";
import Attendance from "@/pages/modules/Attendance";
import Timetable from "@/pages/modules/Timetable";
import Exams from "@/pages/modules/Exams";
import Fees from "@/pages/modules/Fees";
import Homework from "@/pages/modules/Homework";
import Notices from "@/pages/modules/Notices";
import Library from "@/pages/modules/Library";
import Transport from "@/pages/modules/Transport";
import Staff from "@/pages/modules/Staff";
import Reports from "@/pages/modules/Reports";
import Portal from "@/pages/modules/Portal";
import SettingsPage from "@/pages/modules/Settings";
import Platform from "@/pages/modules/Platform";
import Admissions from "@/pages/modules/Admissions";
import Profile from "@/pages/modules/Profile";
import Notifications from "@/pages/modules/Notifications";
import Help from "@/pages/modules/Help";
import NotFound from "@/pages/NotFound";

function Protected({ children }: { children: React.ReactNode }) {
  const { ready, db, user, can } = useStore();
  const location = useLocation();

  if (!ready || !db) return <div className="min-h-screen bg-background"><LoadingBlock label="Loading Smart School ERP…" /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const path = location.pathname;
  if (path === "/dashboard" && !can("/dashboard")) return <Navigate to={defaultLanding(user.role)} replace />;
  if (path !== "/" && path !== "/dashboard" && !can(path)) {
    return (
      <AppLayout user={user}>
        <div className="card mx-auto max-w-md p-10 text-center animate-fade-up">
          <p className="text-4xl">🔒</p>
          <h2 className="mt-3 font-display text-xl font-bold text-white">Access restricted</h2>
          <p className="mt-2 text-sm text-muted">
            The <span className="font-semibold text-foreground">{path.replace("/", "")}</span> module isn't available for the <span className="font-semibold text-brand-strong">{user.role}</span> role.
          </p>
        </div>
      </AppLayout>
    );
  }
  return <AppLayout user={user}>{children}</AppLayout>;
}

function GuestOnly({ children }: { children: React.ReactNode }) {
  const { ready, db, user } = useStore();
  if (!ready || !db) return <div className="min-h-screen bg-background"><LoadingBlock label="Loading Smart School ERP…" /></div>;
  if (user) return <Navigate to={defaultLanding(user.role)} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
      <Route path="/reset-password" element={<GuestOnly><ResetPassword /></GuestOnly>} />

      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/platform" element={<Protected><Platform /></Protected>} />
      <Route path="/admissions" element={<Protected><Admissions /></Protected>} />
      <Route path="/students" element={<Protected><Students /></Protected>} />
      <Route path="/teachers" element={<Protected><Teachers /></Protected>} />
      <Route path="/classes" element={<Protected><Classes /></Protected>} />
      <Route path="/attendance" element={<Protected><Attendance /></Protected>} />
      <Route path="/timetable" element={<Protected><Timetable /></Protected>} />
      <Route path="/exams" element={<Protected><Exams /></Protected>} />
      <Route path="/fees" element={<Protected><Fees /></Protected>} />
      <Route path="/homework" element={<Protected><Homework /></Protected>} />
      <Route path="/notices" element={<Protected><Notices /></Protected>} />
      <Route path="/library" element={<Protected><Library /></Protected>} />
      <Route path="/transport" element={<Protected><Transport /></Protected>} />
      <Route path="/staff" element={<Protected><Staff /></Protected>} />
      <Route path="/reports" element={<Protected><Reports /></Protected>} />
      <Route path="/portal" element={<Protected><Portal /></Protected>} />
      <Route path="/settings" element={<Protected><SettingsPage /></Protected>} />
      <Route path="/profile" element={<Protected><Profile /></Protected>} />
      <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
      <Route path="/help" element={<Protected><Help /></Protected>} />
      <Route path="*" element={<Protected><NotFound /></Protected>} />
    </Routes>
  );
}