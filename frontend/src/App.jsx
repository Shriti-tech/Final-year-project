import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminVerificationPage from './pages/admin/AdminVerificationPage';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyExamChecksPage from './pages/faculty/FacultyExamChecksPage';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentExamsPage from './pages/student/StudentExamsPage';
import StudentResultsPage from './pages/student/StudentResultsPage';
import StudentSupportPage from './pages/student/StudentSupportPage';
import NotFoundPage from './pages/NotFoundPage';
import { useAuth } from './context/AuthContext';

function HomeRedirect() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const routeByRole = {
    ADMIN: '/admin',
    FACULTY: '/faculty',
    STUDENT: '/student'
  };

  return <Navigate to={routeByRole[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/verifications" element={<AdminVerificationPage />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['FACULTY']} />}>
        <Route path="/faculty" element={<FacultyDashboard />} />
        <Route path="/faculty/exam-checks" element={<FacultyExamChecksPage />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/exams" element={<StudentExamsPage />} />
        <Route path="/student/results" element={<StudentResultsPage />} />
        <Route path="/student/support" element={<StudentSupportPage />} />
      </Route>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
