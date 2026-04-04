import { useEffect, useMemo, useState } from 'react';
import {
  adminApi,
  authApi,
  announcementApi,
  complaintApi,
  courseApi,
  departmentApi,
  examApi,
  facultyApi,
  studentApi,
  fileApi,
  settingsApi
} from '../../api/campusApi';
import { MiniBarChart, MiniDonutChart, MiniLineChart } from '../../components/AdminCharts';
import DataTable from '../../components/DataTable';
import FormInput from '../../components/FormInput';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { formatApiError, formatBytes, formatDate, formatDateTime, formatPercent } from '../../utils/formatters';

const adminNav = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/verifications', label: 'Verifications' }
];

const adminSections = [
  { id: 'overview', label: 'Overview' },
  { id: 'users', label: 'Users' },
  { id: 'academics', label: 'Academics' },
  { id: 'exams', label: 'Exams' },
  { id: 'announcements', label: 'Announcements' },
  { id: 'complaints', label: 'Complaints' },
  { id: 'files', label: 'Files & Settings' },
  { id: 'reports', label: 'Reports' },
  { id: 'logs', label: 'Audit Logs' }
];

const initialDepartment = { id: null, name: '', code: '' };
const initialCourse = { id: null, courseCode: '', title: '', credits: '3', departmentId: '', facultyId: '' };
const initialAnnouncement = { id: null, title: '', message: '', audience: 'ALL', scheduledFor: '' };
const initialExam = { id: null, departmentId: '', examName: '', examDate: '', status: 'UPCOMING' };
const initialSettings = { systemName: '', logoUrl: '', passingMarks: '40', allowedFileTypes: 'application/pdf', examRules: '' };
const initialProvisionForm = { role: 'STUDENT', name: '', email: '', password: '', rollNumber: '', batchYear: String(new Date().getFullYear()), employeeCode: '', designation: '', departmentId: '' };
const initialUserForm = { id: null, name: '', email: '', status: 'PENDING', enabled: true };
const initialComplaintResponse = { id: null, status: 'IN_PROGRESS', adminResponse: '' };

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('overview');
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState({ monthlyRegistrations: [], passFailDistribution: [], topPerformers: [], lowPerformers: [], subjectInsights: [], insights: [] });
  const [users, setUsers] = useState([]);
  const [permissions, setPermissions] = useState({ ADMIN: [], FACULTY: [], STUDENT: [] });
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [examMonitoring, setExamMonitoring] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [files, setFiles] = useState([]);
  const [fileSummary, setFileSummary] = useState({ totalFiles: 0, totalStorageBytes: 0, pdfFiles: 0 });
  const [logs, setLogs] = useState([]);
  const [filters, setFilters] = useState({ role: '', status: '', enabled: '' });
  const [departmentForm, setDepartmentForm] = useState(initialDepartment);
  const [courseForm, setCourseForm] = useState(initialCourse);
  const [announcementForm, setAnnouncementForm] = useState(initialAnnouncement);
  const [examForm, setExamForm] = useState(initialExam);
  const [settingsForm, setSettingsForm] = useState(initialSettings);
  const [provisionForm, setProvisionForm] = useState(initialProvisionForm);
  const [userForm, setUserForm] = useState(initialUserForm);
  const [complaintResponse, setComplaintResponse] = useState(initialComplaintResponse);
  const [fileDraft, setFileDraft] = useState({ category: 'QUESTION_PAPER', file: null });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async (currentFilters = filters) => {
    setLoading(true);
    try {
      const enabled = currentFilters.enabled === '' ? undefined : currentFilters.enabled === 'true';
      const [statsRes, analyticsRes, usersRes, deptRes, courseRes, facultyRes, announcementRes, monitorRes, complaintRes, settingsRes, filesRes, fileSummaryRes, logsRes, adminPerms, facultyPerms, studentPerms] = await Promise.all([
        adminApi.stats(),
        adminApi.analytics(),
        adminApi.users({ role: currentFilters.role || undefined, status: currentFilters.status || undefined, enabled }),
        departmentApi.getAll(),
        courseApi.getAll(),
        facultyApi.getAll(),
        announcementApi.getAll(),
        adminApi.examMonitoring(),
        complaintApi.getAll(),
        settingsApi.get(),
        fileApi.getAll(),
        fileApi.summary(),
        adminApi.auditLogs(),
        adminApi.permissions('ADMIN'),
        adminApi.permissions('FACULTY'),
        adminApi.permissions('STUDENT')
      ]);

      setStats(statsRes.data);
      setAnalytics(analyticsRes.data);
      setUsers(usersRes.data);
      setDepartments(deptRes.data);
      setCourses(courseRes.data);
      setFaculty(facultyRes.data);
      setAnnouncements(announcementRes.data);
      setExamMonitoring(monitorRes.data);
      setComplaints(complaintRes.data);
      setFiles(filesRes.data);
      setFileSummary(fileSummaryRes.data);
      setLogs(logsRes.data);
      setPermissions({ ADMIN: adminPerms.data, FACULTY: facultyPerms.data, STUDENT: studentPerms.data });
      setSettingsForm({
        systemName: settingsRes.data.systemName || '',
        logoUrl: settingsRes.data.logoUrl || '',
        passingMarks: String(settingsRes.data.passingMarks ?? 40),
        allowedFileTypes: settingsRes.data.allowedFileTypes || 'application/pdf',
        examRules: settingsRes.data.examRules || ''
      });
      setError('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to load admin control center.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (action, successMessage, afterAction) => {
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(successMessage);
      await loadData();
      afterAction?.();
    } catch (err) {
      setError(formatApiError(err, 'Request failed.'));
    }
  };

  const handleProvisionUser = async (event) => {
    event.preventDefault();
    const basePayload = {
      name: provisionForm.name.trim(),
      email: provisionForm.email.trim(),
      password: provisionForm.password
    };

    if (provisionForm.role === 'ADMIN') {
      await handleAction(() => authApi.register({ ...basePayload, role: 'ADMIN' }), 'Admin account created successfully.', () => setProvisionForm(initialProvisionForm));
      return;
    }

    if (provisionForm.role === 'STUDENT') {
      await handleAction(() => studentApi.create({
        ...basePayload,
        rollNumber: provisionForm.rollNumber.trim(),
        departmentId: Number(provisionForm.departmentId),
        batchYear: Number(provisionForm.batchYear)
      }), 'Student created successfully.', () => setProvisionForm(initialProvisionForm));
      return;
    }

    await handleAction(() => facultyApi.create({
      ...basePayload,
      employeeCode: provisionForm.employeeCode.trim(),
      designation: provisionForm.designation.trim(),
      departmentId: Number(provisionForm.departmentId)
    }), 'Faculty created successfully.', () => setProvisionForm(initialProvisionForm));
  };

  const downloadReport = async (request, filename) => {
    try {
      const { data } = await request();
      const blob = new Blob([data], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(formatApiError(err, 'Unable to export report.'));
    }
  };

  const departmentOptions = [{ value: '', label: 'Select department' }, ...departments.map((item) => ({ value: String(item.id), label: `${item.code} - ${item.name}` }))];
  const facultyOptions = [{ value: '', label: 'Select faculty' }, ...faculty.map((item) => ({ value: String(item.id), label: `${item.name} (${item.employeeCode})` }))];
  const pendingComplaintCount = useMemo(() => complaints.filter((item) => item.status !== 'RESOLVED').length, [complaints]);

  const overviewSection = (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-7">
        <StatCard label="Users" value={stats?.totalUsers ?? 0} accent="bg-slate-900" />
        <StatCard label="Pending" value={stats?.pendingApprovals ?? 0} accent="bg-amber-500" />
        <StatCard label="Exams" value={stats?.totalExams ?? 0} accent="bg-sky-500" />
        <StatCard label="Pass Records" value={stats?.passCount ?? 0} accent="bg-emerald-500" />
        <StatCard label="Fail Records" value={stats?.failCount ?? 0} accent="bg-rose-500" />
        <StatCard label="Complaints" value={stats?.openComplaints ?? 0} accent="bg-violet-500" />
        <StatCard label="Storage" value={formatBytes(stats?.totalStorageBytes ?? 0)} accent="bg-teal-500" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <MiniLineChart title="Monthly Registrations" points={analytics.monthlyRegistrations} valueFormatter={(value) => Math.round(value)} />
        <MiniDonutChart title="Pass vs Fail" points={analytics.passFailDistribution} />
        <MiniBarChart title="Top Performers" points={analytics.topPerformers.map((item) => ({ label: item.studentName.split(' ')[0], value: item.averageScore }))} valueFormatter={(value) => formatPercent(value)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <SectionCard title="AI Insights" subtitle="Automated academic and operational signals for quick decisions.">
          <div className="space-y-3">
            {analytics.insights.map((item, index) => <div key={`${item.message}-${index}`} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"><span className="mr-2 font-semibold uppercase text-slate-500">{item.severity}</span>{item.message}</div>)}
          </div>
        </SectionCard>
        <SectionCard title="Role Permissions" subtitle="Current RBAC matrix in effect.">
          <div className="space-y-4">
            {Object.entries(permissions).map(([role, items]) => <div key={role} className="rounded-3xl bg-white p-4"><p className="text-sm font-semibold text-slate-800">{role}</p><div className="mt-3 flex flex-wrap gap-2">{items.map((item) => <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{item}</span>)}</div></div>)}
          </div>
        </SectionCard>
      </div>
    </div>
  );
  const usersSection = (
    <div className="space-y-6">
      <SectionCard title="User Filters" subtitle="Slice admin, faculty, and student accounts before taking action.">
        <div className="grid gap-4 md:grid-cols-4">
          <FormInput label="Role" as="select" value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })} options={[{ value: '', label: 'All roles' }, { value: 'ADMIN', label: 'Admin' }, { value: 'FACULTY', label: 'Faculty' }, { value: 'STUDENT', label: 'Student' }]} />
          <FormInput label="Status" as="select" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} options={[{ value: '', label: 'All statuses' }, { value: 'PENDING', label: 'Pending' }, { value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }]} />
          <FormInput label="Account" as="select" value={filters.enabled} onChange={(e) => setFilters({ ...filters, enabled: e.target.value })} options={[{ value: '', label: 'All accounts' }, { value: 'true', label: 'Enabled' }, { value: 'false', label: 'Disabled' }]} />
          <div className="flex items-end gap-3">
            <button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white" onClick={() => loadData(filters)}>Apply</button>
            <button className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700" onClick={() => { const reset = { role: '', status: '', enabled: '' }; setFilters(reset); loadData(reset); }}>Reset</button>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="User Management" subtitle="Approve, reject, disable, edit, or remove users from one focused table.">
        <DataTable columns={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'role', label: 'Role' },
          { key: 'status', label: 'Status' },
          { key: 'enabled', label: 'Enabled', render: (row) => row.enabled ? 'Yes' : 'No' },
          { key: 'actions', label: 'Actions', render: (row) => <div className="flex flex-wrap gap-2"><button className="text-teal-700" onClick={() => { setUserForm(row); setActiveSection('users'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button>{row.status === 'PENDING' ? <button className="text-emerald-700" onClick={() => handleAction(() => adminApi.updateUserStatus(row.id, 'APPROVED'), 'User approved successfully.')}>Approve</button> : null}{row.status !== 'REJECTED' ? <button className="text-amber-700" onClick={() => handleAction(() => adminApi.updateUserStatus(row.id, 'REJECTED'), 'User rejected successfully.')}>Reject</button> : null}<button className="text-sky-700" onClick={() => handleAction(() => adminApi.toggleUser(row.id, !row.enabled), row.enabled ? 'User disabled successfully.' : 'User enabled successfully.')}>{row.enabled ? 'Disable' : 'Enable'}</button><button className="text-red-600" onClick={() => handleAction(() => adminApi.deleteUser(row.id), 'User deleted successfully.')}>Delete</button></div> }
        ]} rows={users} />
      </SectionCard>

      <div className="grid gap-6 2xl:grid-cols-2">
        <SectionCard title="Add New User" subtitle="Provision admin, faculty, or student accounts without leaving the page.">
          <form className="grid gap-4 lg:grid-cols-2" onSubmit={handleProvisionUser}>
            <FormInput label="Role" as="select" value={provisionForm.role} onChange={(e) => setProvisionForm({ ...provisionForm, role: e.target.value })} options={[{ value: 'STUDENT', label: 'Student' }, { value: 'FACULTY', label: 'Faculty' }, { value: 'ADMIN', label: 'Admin' }]} />
            <FormInput label="Name" value={provisionForm.name} onChange={(e) => setProvisionForm({ ...provisionForm, name: e.target.value })} required />
            <FormInput label="Email" type="email" value={provisionForm.email} onChange={(e) => setProvisionForm({ ...provisionForm, email: e.target.value })} required />
            <FormInput label="Password" type="password" value={provisionForm.password} onChange={(e) => setProvisionForm({ ...provisionForm, password: e.target.value })} required />
            {provisionForm.role !== 'ADMIN' ? <FormInput label="Department" as="select" value={provisionForm.departmentId} onChange={(e) => setProvisionForm({ ...provisionForm, departmentId: e.target.value })} options={departmentOptions} required /> : null}
            {provisionForm.role === 'STUDENT' ? <><FormInput label="Roll Number" value={provisionForm.rollNumber} onChange={(e) => setProvisionForm({ ...provisionForm, rollNumber: e.target.value })} required /><FormInput label="Batch Year" type="number" min="2020" max="2100" value={provisionForm.batchYear} onChange={(e) => setProvisionForm({ ...provisionForm, batchYear: e.target.value })} required /></> : null}
            {provisionForm.role === 'FACULTY' ? <><FormInput label="Employee Code" value={provisionForm.employeeCode} onChange={(e) => setProvisionForm({ ...provisionForm, employeeCode: e.target.value })} required /><FormInput label="Designation" value={provisionForm.designation} onChange={(e) => setProvisionForm({ ...provisionForm, designation: e.target.value })} required /></> : null}
            <div className="flex gap-3 lg:col-span-2"><button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">Create {provisionForm.role.charAt(0) + provisionForm.role.slice(1).toLowerCase()}</button><button type="button" onClick={() => setProvisionForm(initialProvisionForm)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
          </form>
        </SectionCard>

        <SectionCard title="Edit User" subtitle="Update general account details and access state.">
          <form className="grid gap-4 lg:grid-cols-2" onSubmit={(event) => { event.preventDefault(); handleAction(() => adminApi.updateUser(userForm.id, { name: userForm.name.trim(), email: userForm.email.trim(), status: userForm.status, enabled: Boolean(userForm.enabled) }), 'User updated successfully.', () => setUserForm(initialUserForm)); }}>
            <FormInput label="Name" value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} required />
            <FormInput label="Email" type="email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} required />
            <FormInput label="Status" as="select" value={userForm.status} onChange={(e) => setUserForm({ ...userForm, status: e.target.value })} options={[{ value: 'PENDING', label: 'Pending' }, { value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }]} />
            <FormInput label="Enabled" as="select" value={String(userForm.enabled)} onChange={(e) => setUserForm({ ...userForm, enabled: e.target.value === 'true' })} options={[{ value: 'true', label: 'Enabled' }, { value: 'false', label: 'Disabled' }]} />
            <div className="flex gap-3 lg:col-span-2"><button disabled={!userForm.id} className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:bg-slate-300">Save User</button><button type="button" onClick={() => setUserForm(initialUserForm)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Clear</button></div>
          </form>
        </SectionCard>
      </div>
    </div>
  );

  const academicsSection = (
    <div className="space-y-6">
      <div className="grid gap-6 2xl:grid-cols-2">
        <SectionCard title="Departments" subtitle="Create and maintain department records with a roomy form area.">
          <form className="grid gap-4 lg:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const payload = { name: departmentForm.name.trim(), code: departmentForm.code.trim().toUpperCase() }; handleAction(() => departmentForm.id ? departmentApi.update(departmentForm.id, payload) : departmentApi.create(payload), departmentForm.id ? 'Department updated successfully.' : 'Department created successfully.', () => setDepartmentForm(initialDepartment)); }}>
            <FormInput label="Department Name" value={departmentForm.name} onChange={(e) => setDepartmentForm({ ...departmentForm, name: e.target.value })} required />
            <FormInput label="Code" value={departmentForm.code} onChange={(e) => setDepartmentForm({ ...departmentForm, code: e.target.value.toUpperCase() })} required />
            <div className="flex gap-3 lg:col-span-2"><button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">{departmentForm.id ? 'Update' : 'Create'} Department</button><button type="button" onClick={() => setDepartmentForm(initialDepartment)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
          </form>
        </SectionCard>

        <SectionCard title="Courses" subtitle="Assign faculty and manage department courses without squeezing the inputs.">
          <form className="grid gap-4 lg:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const payload = { courseCode: courseForm.courseCode.trim().toUpperCase(), title: courseForm.title.trim(), credits: Number(courseForm.credits), departmentId: Number(courseForm.departmentId), facultyId: courseForm.facultyId ? Number(courseForm.facultyId) : null }; handleAction(() => courseForm.id ? courseApi.update(courseForm.id, payload) : courseApi.create(payload), courseForm.id ? 'Course updated successfully.' : 'Course created successfully.', () => setCourseForm(initialCourse)); }}>
            <FormInput label="Course Code" value={courseForm.courseCode} onChange={(e) => setCourseForm({ ...courseForm, courseCode: e.target.value.toUpperCase() })} required />
            <FormInput label="Title" value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} required />
            <FormInput label="Credits" type="number" min="1" value={courseForm.credits} onChange={(e) => setCourseForm({ ...courseForm, credits: e.target.value })} required />
            <FormInput label="Department" as="select" value={courseForm.departmentId} onChange={(e) => setCourseForm({ ...courseForm, departmentId: e.target.value })} options={departmentOptions} required />
            <FormInput label="Assigned Faculty" as="select" value={courseForm.facultyId} onChange={(e) => setCourseForm({ ...courseForm, facultyId: e.target.value })} options={facultyOptions} />
            <div className="flex gap-3 lg:col-span-2"><button className="rounded-2xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white">{courseForm.id ? 'Update' : 'Create'} Course</button><button type="button" onClick={() => setCourseForm(initialCourse)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
          </form>
        </SectionCard>
      </div>

      <SectionCard title="Department Records" subtitle="Full-width department table for easier scanning and actions.">
        <DataTable columns={[{ key: 'name', label: 'Department' }, { key: 'code', label: 'Code' }, { key: 'actions', label: 'Actions', render: (row) => <div className="flex gap-3"><button className="text-teal-700" onClick={() => setDepartmentForm(row)}>Edit</button><button className="text-red-600" onClick={() => handleAction(() => departmentApi.remove(row.id), 'Department deleted successfully.')}>Delete</button></div> }]} rows={departments} />
      </SectionCard>

      <SectionCard title="Course Records" subtitle="Full-width course table with clearer alignment and more room for data.">
        <DataTable columns={[{ key: 'courseCode', label: 'Code' }, { key: 'title', label: 'Title' }, { key: 'departmentName', label: 'Department' }, { key: 'facultyName', label: 'Faculty' }, { key: 'credits', label: 'Credits' }, { key: 'actions', label: 'Actions', render: (row) => <div className="flex gap-3"><button className="text-teal-700" onClick={() => setCourseForm({ id: row.id, courseCode: row.courseCode, title: row.title, credits: String(row.credits), departmentId: String(row.departmentId), facultyId: row.facultyId ? String(row.facultyId) : '' })}>Edit</button><button className="text-red-600" onClick={() => handleAction(() => courseApi.remove(row.id), 'Course deleted successfully.')}>Delete</button></div> }]} rows={courses} />
      </SectionCard>
    </div>
  );

  const examsSection = (
    <SectionCard title="Exam Management" subtitle="Admin only creates department-level exams here.">
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); const payload = { departmentId: Number(examForm.departmentId), examName: examForm.examName.trim(), examDate: examForm.examDate, status: examForm.status }; handleAction(() => examForm.id ? examApi.update(examForm.id, payload) : examApi.create(payload), examForm.id ? 'Exam updated successfully.' : 'Exam created successfully.', () => setExamForm(initialExam)); }}>
          <FormInput label="Exam Name" value={examForm.examName} onChange={(e) => setExamForm({ ...examForm, examName: e.target.value })} required />
          <FormInput label="Department" as="select" value={examForm.departmentId} onChange={(e) => setExamForm({ ...examForm, departmentId: e.target.value })} options={departmentOptions} required />
          <FormInput label="Exam Date" type="date" value={examForm.examDate} onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })} required />
          <FormInput label="Status" as="select" value={examForm.status} onChange={(e) => setExamForm({ ...examForm, status: e.target.value })} options={[{ value: 'UPCOMING', label: 'Upcoming' }, { value: 'ACTIVE', label: 'Active' }, { value: 'COMPLETED', label: 'Completed' }]} required />
          <div className="flex gap-3"><button className="rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white">{examForm.id ? 'Update' : 'Create'} Exam</button><button type="button" onClick={() => setExamForm(initialExam)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
        </form>
        <DataTable columns={[{ key: 'examName', label: 'Exam' }, { key: 'departmentName', label: 'Department' }, { key: 'examDate', label: 'Date', render: (row) => formatDate(row.examDate) }, { key: 'status', label: 'Status' }, { key: 'questionPaperCount', label: 'QPs' }, { key: 'submissionCount', label: 'Submissions' }, { key: 'evaluatedCount', label: 'Evaluated' }, { key: 'pendingEvaluationCount', label: 'Pending' }, { key: 'actions', label: 'Actions', render: (row) => <div className="flex gap-2"><button className="text-teal-700" onClick={() => setExamForm({ id: row.id, departmentId: String(row.departmentId), examName: row.examName, examDate: row.examDate, status: row.status })}>Edit</button><button className="text-red-600" onClick={() => handleAction(() => examApi.remove(row.id), 'Exam deleted successfully.')}>Delete</button></div> }]} rows={examMonitoring} />
      </div>
    </SectionCard>
  );
  const announcementsSection = (
    <div className="space-y-6">
      <SectionCard title="Announcement Composer" subtitle="Create and schedule announcements in a wider, easier-to-use editor.">
        <form className="grid gap-4 lg:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const payload = { title: announcementForm.title.trim(), message: announcementForm.message.trim(), audience: announcementForm.audience, scheduledFor: announcementForm.scheduledFor || null }; handleAction(() => announcementForm.id ? announcementApi.update(announcementForm.id, payload) : announcementApi.create(payload), announcementForm.id ? 'Announcement updated successfully.' : 'Announcement created successfully.', () => setAnnouncementForm(initialAnnouncement)); }}>
          <FormInput label="Title" value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} required />
          <FormInput label="Audience" as="select" value={announcementForm.audience} onChange={(e) => setAnnouncementForm({ ...announcementForm, audience: e.target.value })} options={[{ value: 'ALL', label: 'All users' }, { value: 'STUDENT', label: 'Students only' }, { value: 'FACULTY', label: 'Faculty only' }]} />
          <FormInput label="Schedule (optional)" type="datetime-local" value={announcementForm.scheduledFor} onChange={(e) => setAnnouncementForm({ ...announcementForm, scheduledFor: e.target.value })} />
          <div className="lg:col-span-2"><FormInput label="Message" as="textarea" rows="7" value={announcementForm.message} onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })} required /></div>
          <div className="flex gap-3 lg:col-span-2"><button className="rounded-2xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white">{announcementForm.id ? 'Update' : 'Create'} Announcement</button><button type="button" onClick={() => setAnnouncementForm(initialAnnouncement)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
        </form>
      </SectionCard>

      <SectionCard title="Announcement Records" subtitle="Full-width table for reviewing scheduled and published announcements clearly.">
        <DataTable columns={[{ key: 'title', label: 'Title' }, { key: 'audience', label: 'Audience' }, { key: 'scheduledFor', label: 'Schedule', render: (row) => row.scheduledFor ? formatDateTime(row.scheduledFor) : 'Immediate' }, { key: 'published', label: 'Status', render: (row) => row.published ? 'Published' : 'Scheduled' }, { key: 'actions', label: 'Actions', render: (row) => <div className="flex gap-3"><button className="text-teal-700" onClick={() => setAnnouncementForm({ id: row.id, title: row.title, message: row.message, audience: row.audience, scheduledFor: row.scheduledFor ? row.scheduledFor.slice(0, 16) : '' })}>Edit</button><button className="text-red-600" onClick={() => handleAction(() => announcementApi.remove(row.id), 'Announcement deleted successfully.')}>Delete</button></div> }]} rows={announcements} />
      </SectionCard>
    </div>
  );

  const complaintsSection = (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <SectionCard title="Complaint Resolution" subtitle="Review student issues and respond from one focused panel.">
        <div className="mb-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">Active complaints requiring attention: <span className="font-semibold text-slate-900">{pendingComplaintCount}</span></div>
        <DataTable columns={[{ key: 'studentName', label: 'Student' }, { key: 'subject', label: 'Subject' }, { key: 'status', label: 'Status' }, { key: 'updatedAt', label: 'Updated', render: (row) => formatDateTime(row.updatedAt) }, { key: 'actions', label: 'Actions', render: (row) => <button className="text-teal-700" onClick={() => setComplaintResponse({ id: row.id, status: row.status, adminResponse: row.adminResponse || '' })}>Respond</button> }]} rows={complaints} emptyText="No complaints submitted yet." />
      </SectionCard>
      <SectionCard title="Respond to Complaint" subtitle="Update status and leave an admin response.">
        <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); handleAction(() => complaintApi.respond(complaintResponse.id, { status: complaintResponse.status, adminResponse: complaintResponse.adminResponse }), 'Complaint updated successfully.', () => setComplaintResponse(initialComplaintResponse)); }}>
          <FormInput label="Resolution Status" as="select" value={complaintResponse.status} onChange={(e) => setComplaintResponse({ ...complaintResponse, status: e.target.value })} options={[{ value: 'OPEN', label: 'Open' }, { value: 'IN_PROGRESS', label: 'In Progress' }, { value: 'RESOLVED', label: 'Resolved' }]} />
          <FormInput label="Response" as="textarea" rows="5" value={complaintResponse.adminResponse} onChange={(e) => setComplaintResponse({ ...complaintResponse, adminResponse: e.target.value })} />
          <div className="flex gap-3"><button disabled={!complaintResponse.id} className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:bg-slate-300">Save Response</button><button type="button" onClick={() => setComplaintResponse(initialComplaintResponse)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Clear</button></div>
        </form>
      </SectionCard>
    </div>
  );

  const filesSection = (
    <div className="space-y-6">
      <SectionCard title="File Uploads" subtitle="Upload PDFs and monitor storage in a roomier management area.">
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Files" value={fileSummary.totalFiles} accent="bg-slate-900" />
            <StatCard label="PDFs" value={fileSummary.pdfFiles} accent="bg-red-500" />
            <StatCard label="Used" value={formatBytes(fileSummary.totalStorageBytes)} accent="bg-teal-500" />
          </div>
          <form className="grid gap-4 lg:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const formData = new FormData(); formData.append('file', fileDraft.file); formData.append('category', fileDraft.category); handleAction(() => fileApi.upload(formData), 'File uploaded successfully.', () => setFileDraft({ category: 'QUESTION_PAPER', file: null })); }}>
            <FormInput label="Category" as="select" value={fileDraft.category} onChange={(e) => setFileDraft({ ...fileDraft, category: e.target.value })} options={[{ value: 'QUESTION_PAPER', label: 'Question Paper' }, { value: 'ANSWER_SHEET', label: 'Answer Sheet' }, { value: 'GENERAL', label: 'General PDF' }]} />
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700"><span>PDF File</span><input type="file" accept="application/pdf" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800" onChange={(e) => setFileDraft({ ...fileDraft, file: e.target.files?.[0] || null })} /></label>
            <div className="lg:col-span-2"><button disabled={!fileDraft.file} className="w-fit rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:bg-slate-300">Upload PDF</button></div>
          </form>
        </div>
      </SectionCard>

      <SectionCard title="File Records" subtitle="Full-width file table with clearer alignment and easier actions.">
        <DataTable columns={[{ key: 'originalName', label: 'File' }, { key: 'category', label: 'Category' }, { key: 'sizeBytes', label: 'Size', render: (row) => formatBytes(row.sizeBytes) }, { key: 'uploadedAt', label: 'Uploaded', render: (row) => formatDateTime(row.uploadedAt) }, { key: 'actions', label: 'Actions', render: (row) => <button className="text-red-600" onClick={() => handleAction(() => fileApi.remove(row.id), 'File deleted successfully.')}>Delete</button> }]} rows={files} emptyText="No uploaded PDFs yet." />
      </SectionCard>

      <SectionCard title="System Settings" subtitle="A wider settings form for platform configuration and rule updates.">
        <form className="grid gap-4 lg:grid-cols-2" onSubmit={(event) => { event.preventDefault(); handleAction(() => settingsApi.update({ systemName: settingsForm.systemName.trim(), logoUrl: settingsForm.logoUrl.trim(), passingMarks: Number(settingsForm.passingMarks), allowedFileTypes: settingsForm.allowedFileTypes.trim(), examRules: settingsForm.examRules.trim() }), 'Settings updated successfully.'); }}>
          <FormInput label="System Name" value={settingsForm.systemName} onChange={(e) => setSettingsForm({ ...settingsForm, systemName: e.target.value })} required />
          <FormInput label="Logo URL" value={settingsForm.logoUrl} onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })} />
          <FormInput label="Passing Marks" type="number" value={settingsForm.passingMarks} onChange={(e) => setSettingsForm({ ...settingsForm, passingMarks: e.target.value })} required />
          <FormInput label="Allowed File Types" value={settingsForm.allowedFileTypes} onChange={(e) => setSettingsForm({ ...settingsForm, allowedFileTypes: e.target.value })} required />
          <div className="lg:col-span-2"><FormInput label="Exam Rules" as="textarea" rows="8" value={settingsForm.examRules} onChange={(e) => setSettingsForm({ ...settingsForm, examRules: e.target.value })} /></div>
          <div className="lg:col-span-2"><button className="w-fit rounded-2xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white">Save Settings</button></div>
        </form>
      </SectionCard>
    </div>
  );

  const reportsSection = (
    <SectionCard title="Reports and Analytics" subtitle="Review top performers, low performers, subject health, and export report files.">
      <div className="flex flex-wrap gap-3"><button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white" onClick={() => downloadReport(adminApi.exportStudentsReport, 'student-performance-report.csv')}>Export Student Report</button><button className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white" onClick={() => downloadReport(adminApi.exportSubjectsReport, 'subject-insights-report.csv')}>Export Subject Report</button></div>
      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <DataTable columns={[{ key: 'studentName', label: 'Top Students' }, { key: 'rollNumber', label: 'Roll No' }, { key: 'averageScore', label: 'Average', render: (row) => formatPercent(row.averageScore) }, { key: 'passRate', label: 'Pass Rate', render: (row) => formatPercent(row.passRate) }]} rows={analytics.topPerformers} emptyText="No top performer data yet." />
        <DataTable columns={[{ key: 'studentName', label: 'Low Performers' }, { key: 'departmentName', label: 'Department' }, { key: 'averageScore', label: 'Average', render: (row) => formatPercent(row.averageScore) }, { key: 'passRate', label: 'Pass Rate', render: (row) => formatPercent(row.passRate) }]} rows={analytics.lowPerformers} emptyText="No low performer data yet." />
      </div>
      <div className="mt-5"><DataTable columns={[{ key: 'courseCode', label: 'Course' }, { key: 'courseTitle', label: 'Title' }, { key: 'averageScore', label: 'Average', render: (row) => formatPercent(row.averageScore) }, { key: 'passRate', label: 'Pass Rate', render: (row) => formatPercent(row.passRate) }, { key: 'studentCount', label: 'Students' }]} rows={analytics.subjectInsights} emptyText="No subject analysis available yet." /></div>
    </SectionCard>
  );

  const logsSection = (
    <SectionCard title="Audit Logs" subtitle="Track approvals, file actions, announcements, marks, and other administrative activity.">
      <DataTable columns={[{ key: 'createdAt', label: 'Timestamp', render: (row) => formatDateTime(row.createdAt) }, { key: 'userName', label: 'Actor' }, { key: 'action', label: 'Action' }, { key: 'targetType', label: 'Target' }, { key: 'details', label: 'Details' }]} rows={logs} emptyText="No audit logs recorded yet." />
    </SectionCard>
  );
  const sectionContent = {
    overview: overviewSection,
    users: usersSection,
    academics: academicsSection,
    exams: examsSection,
    announcements: announcementsSection,
    complaints: complaintsSection,
    files: filesSection,
    reports: reportsSection,
    logs: logsSection
  };

  return (
    <DashboardLayout title="Admin Control Center" subtitle="A cleaner admin workspace with menu-based navigation instead of one congested page." navItems={adminNav}>
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}
      {loading ? <SectionCard title="Loading" subtitle="Refreshing live admin data."><p className="text-sm text-slate-500">Please wait...</p></SectionCard> : (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white/80 p-5 shadow-soft lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-800">Admin Menu</p>
              <p className="text-sm text-slate-500">Open one management area at a time to reduce clutter.</p>
            </div>
            <button type="button" onClick={() => loadData(filters)} className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Refresh Data</button>
          </div>

          <div className="grid gap-6 xl:grid-cols-[250px_minmax(0,1fr)]">
            <aside className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-soft">
              <div className="space-y-2">
                {adminSections.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${activeSection === section.id ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}`}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </aside>
            <div className="min-w-0 space-y-6">
              {sectionContent[activeSection]}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}




