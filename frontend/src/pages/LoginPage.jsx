import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import FormInput from '../components/FormInput';
import { departmentApi } from '../api/campusApi';
import { useAuth } from '../context/AuthContext';
import { formatApiError } from '../utils/formatters';

const demoCredentials = [
  { role: 'Admin', email: 'admin@campus.com', password: 'password' },
  { role: 'Faculty', email: 'faculty@campus.com', password: 'password' },
  { role: 'Student', email: 'student@campus.com', password: 'password' }
];

const initialRegisterForm = {
  name: '',
  email: '',
  password: '',
  role: 'STUDENT',
  departmentId: '',
  rollNumber: '',
  batchYear: '2026',
  employeeCode: '',
  designation: ''
};

export default function LoginPage() {
  const { user, login, register, loading } = useAuth();
  const [mode, setMode] = useState('login');
  const [loginForm, setLoginForm] = useState({ email: 'admin@campus.com', password: 'password' });
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    departmentApi.getAll()
      .then(({ data }) => setDepartments(data))
      .catch((err) => setError(formatApiError(err, 'Unable to load department list for registration.')));
  }, []);

  const departmentOptions = useMemo(
    () => [{ value: '', label: 'Select department' }, ...departments.map((item) => ({ value: item.id, label: `${item.code} - ${item.name}` }))],
    [departments]
  );

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');
    const result = await login(loginForm);
    if (!result.ok) {
      setError(result.message);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    const payload = {
      ...registerForm,
      departmentId: registerForm.role === 'ADMIN' ? null : Number(registerForm.departmentId),
      batchYear: registerForm.role === 'STUDENT' ? Number(registerForm.batchYear) : null,
      rollNumber: registerForm.role === 'STUDENT' ? registerForm.rollNumber : null,
      employeeCode: registerForm.role === 'FACULTY' ? registerForm.employeeCode : null,
      designation: registerForm.role === 'FACULTY' ? registerForm.designation : null
    };

    const result = await register(payload);
    if (!result.ok) {
      setError(result.message);
      return;
    }

    setSuccessMessage(result.message || 'Your account is pending admin approval.');
    setRegisterForm(initialRegisterForm);
    setMode('login');
  };

  const role = registerForm.role;

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-6xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="card-surface rounded-[2rem] p-8 shadow-soft md:p-12">
          <p className="mb-4 inline-flex rounded-full bg-orange-100 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-orange-700">
            Smart Campus Management System
          </p>
          <h1 className="title-font max-w-2xl text-5xl font-bold leading-tight text-slate-900">
            Secure campus access for administration, faculty operations, and student services.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Sign in with approved accounts or register a new Admin, Faculty, or Student account for admin verification.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {demoCredentials.map((credential) => (
              <button
                key={credential.role}
                type="button"
                onClick={() => {
                  setMode('login');
                  setSuccessMessage('');
                  setLoginForm({ email: credential.email, password: credential.password });
                }}
                className="rounded-3xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-1 hover:border-teal-400"
              >
                <p className="title-font text-lg font-bold text-slate-900">{credential.role}</p>
                <p className="mt-2 text-sm text-slate-500">{credential.email}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-400">password</p>
              </button>
            ))}
          </div>
        </div>

        <div className="card-surface rounded-[2rem] p-8 shadow-soft md:p-10">
          <div className="mb-6 flex rounded-2xl bg-slate-100 p-1">
            <button type="button" onClick={() => setMode('login')} className={`flex-1 rounded-2xl px-4 py-3 text-sm font-semibold transition ${mode === 'login' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>
              Login
            </button>
            <button type="button" onClick={() => setMode('register')} className={`flex-1 rounded-2xl px-4 py-3 text-sm font-semibold transition ${mode === 'register' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>
              Register
            </button>
          </div>

          {successMessage ? <p className="mb-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{successMessage}</p> : null}

          {mode === 'login' ? (
            <>
              <h2 className="title-font text-3xl font-bold text-slate-900">Secure Login</h2>
              <p className="mt-2 text-slate-500">Only admin-approved accounts can sign in and access dashboards.</p>
              <form className="mt-8 space-y-5" onSubmit={handleLogin}>
                <FormInput label="Email" type="email" value={loginForm.email} onChange={(event) => setLoginForm((current) => ({ ...current, email: event.target.value }))} required />
                <FormInput label="Password" type="password" value={loginForm.password} onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))} required />
                {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
                <button type="submit" disabled={loading} className="w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60">
                  {loading ? 'Signing in...' : 'Login'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="title-font text-3xl font-bold text-slate-900">Create Account</h2>
              <p className="mt-2 text-slate-500">Your account will stay pending until an admin reviews and approves it.</p>
              <form className="mt-8 space-y-4" onSubmit={handleRegister}>
                <FormInput label="Full Name" value={registerForm.name} onChange={(e) => setRegisterForm((current) => ({ ...current, name: e.target.value }))} required />
                <FormInput label="Email" type="email" value={registerForm.email} onChange={(e) => setRegisterForm((current) => ({ ...current, email: e.target.value }))} required />
                <FormInput label="Password" type="password" value={registerForm.password} onChange={(e) => setRegisterForm((current) => ({ ...current, password: e.target.value }))} required />
                <FormInput label="Role" as="select" value={registerForm.role} onChange={(e) => setRegisterForm((current) => ({ ...current, role: e.target.value, departmentId: '', rollNumber: '', batchYear: '2026', employeeCode: '', designation: '' }))} options={[{ value: 'ADMIN', label: 'Admin' }, { value: 'FACULTY', label: 'Faculty' }, { value: 'STUDENT', label: 'Student' }]} />

                {role !== 'ADMIN' ? <FormInput label="Department" as="select" value={registerForm.departmentId} onChange={(e) => setRegisterForm((current) => ({ ...current, departmentId: e.target.value }))} options={departmentOptions} required /> : null}
                {role === 'STUDENT' ? <><FormInput label="Roll Number" value={registerForm.rollNumber} onChange={(e) => setRegisterForm((current) => ({ ...current, rollNumber: e.target.value }))} required /><FormInput label="Batch Year" type="number" value={registerForm.batchYear} onChange={(e) => setRegisterForm((current) => ({ ...current, batchYear: e.target.value }))} required /></> : null}
                {role === 'FACULTY' ? <><FormInput label="Employee Code" value={registerForm.employeeCode} onChange={(e) => setRegisterForm((current) => ({ ...current, employeeCode: e.target.value }))} required /><FormInput label="Designation" value={registerForm.designation} onChange={(e) => setRegisterForm((current) => ({ ...current, designation: e.target.value }))} required /></> : null}

                {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
                <button type="submit" disabled={loading} className="w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60">
                  {loading ? 'Submitting...' : 'Register'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
