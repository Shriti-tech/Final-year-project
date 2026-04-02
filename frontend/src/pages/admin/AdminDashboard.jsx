import { useEffect, useState } from 'react';
import {
  adminApi,
  announcementApi,
  courseApi,
  departmentApi,
  facultyApi,
  scheduleApi,
  studentApi
} from '../../api/campusApi';
import DataTable from '../../components/DataTable';
import FormInput from '../../components/FormInput';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { formatApiError, formatDateTime } from '../../utils/formatters';

const adminNav = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/verifications', label: 'Verifications' }
];

const initialDepartment = { id: null, name: '', code: '' };
const initialStudent = { id: null, name: '', email: '', password: '', rollNumber: '', departmentId: '', batchYear: '2026' };
const initialFaculty = { id: null, name: '', email: '', password: '', employeeCode: '', designation: '', departmentId: '' };
const initialCourse = { id: null, courseCode: '', title: '', credits: '3', departmentId: '', facultyId: '' };
const initialSchedule = { id: null, courseId: '', facultyId: '', dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '10:00', roomNumber: '' };
const initialAnnouncement = { title: '', message: '', audience: 'ALL' };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [users, setUsers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [departmentForm, setDepartmentForm] = useState(initialDepartment);
  const [studentForm, setStudentForm] = useState(initialStudent);
  const [facultyForm, setFacultyForm] = useState(initialFaculty);
  const [courseForm, setCourseForm] = useState(initialCourse);
  const [scheduleForm, setScheduleForm] = useState(initialSchedule);
  const [announcementForm, setAnnouncementForm] = useState(initialAnnouncement);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [courseError, setCourseError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, deptRes, studentRes, facultyRes, courseRes, scheduleRes, announcementRes] = await Promise.all([
        adminApi.stats(),
        adminApi.users(),
        departmentApi.getAll(),
        studentApi.getAll(),
        facultyApi.getAll(),
        courseApi.getAll(),
        scheduleApi.getAll(),
        announcementApi.getAll()
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setDepartments(deptRes.data);
      setStudents(studentRes.data);
      setFaculty(facultyRes.data);
      setCourses(courseRes.data);
      setSchedules(scheduleRes.data);
      setAnnouncements(announcementRes.data);
    } catch (err) {
      setError(formatApiError(err, 'Unable to load admin dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (action, successMessage, resetForm, customErrorMessage) => {
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(successMessage);
      resetForm?.();
      await loadData();
    } catch (err) {
      setError(`${customErrorMessage ? `${customErrorMessage} ` : ''}${formatApiError(err, 'Request failed.')}`.trim());
    }
  };

  const handleCourseSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setCourseError('');

    const trimmedCode = courseForm.courseCode.trim().toUpperCase();
    const trimmedTitle = courseForm.title.trim();
    const departmentId = Number(courseForm.departmentId);
    const credits = Number(courseForm.credits);
    const facultyId = courseForm.facultyId ? Number(courseForm.facultyId) : null;

    if (!trimmedCode || !trimmedTitle) {
      setCourseError('Course code and title are required.');
      return;
    }

    if (!departmentId || Number.isNaN(departmentId)) {
      setCourseError('Please select a valid department before creating a course.');
      return;
    }

    if (!credits || Number.isNaN(credits) || credits < 1) {
      setCourseError('Credits must be a valid number greater than or equal to 1.');
      return;
    }

    const payload = { courseCode: trimmedCode, title: trimmedTitle, credits, departmentId, facultyId };

    try {
      if (courseForm.id) {
        await courseApi.update(courseForm.id, payload);
        setMessage('Course updated successfully.');
      } else {
        await courseApi.create(payload);
        setMessage('Course created successfully.');
      }
      setCourseForm(initialCourse);
      await loadData();
    } catch (err) {
      setCourseError(`Course save failed. ${formatApiError(err, 'Unable to save course.')}`);
    }
  };

  const editCourse = (row) => {
    setCourseError('');
    setCourseForm({
      id: row.id,
      courseCode: row.courseCode ?? '',
      title: row.title ?? '',
      credits: String(row.credits ?? '3'),
      departmentId: String(row.departmentId ?? ''),
      facultyId: row.facultyId ? String(row.facultyId) : ''
    });
  };

  const departmentOptions = departments.map((item) => ({ value: String(item.id), label: `${item.code} - ${item.name}` }));
  const facultyOptions = [{ value: '', label: 'Unassigned' }, ...faculty.map((item) => ({ value: String(item.id), label: `${item.name} (${item.employeeCode})` }))];
  const courseOptions = courses.map((item) => ({ value: item.id, label: `${item.courseCode} - ${item.title}` }));

  return (
    <DashboardLayout title="Admin Command Center" subtitle="Manage departments, users, courses, schedules, communication, and user approvals from one workspace." navItems={adminNav}>
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

      {loading ? (
        <SectionCard title="Loading" subtitle="Fetching smart campus records.">
          <p className="text-sm text-slate-500">Please wait...</p>
        </SectionCard>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
            <StatCard label="Users" value={stats?.totalUsers ?? 0} accent="bg-slate-900" />
            <StatCard label="Students" value={stats?.totalStudents ?? 0} accent="bg-teal-500" />
            <StatCard label="Faculty" value={stats?.totalFaculty ?? 0} accent="bg-orange-500" />
            <StatCard label="Departments" value={stats?.totalDepartments ?? 0} accent="bg-sky-500" />
            <StatCard label="Courses" value={stats?.totalCourses ?? 0} accent="bg-pink-500" />
            <StatCard label="Announcements" value={stats?.totalAnnouncements ?? 0} accent="bg-violet-500" />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <SectionCard title="Departments" subtitle="Create and maintain academic departments.">
              <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => {
                event.preventDefault();
                const payload = { name: departmentForm.name.trim(), code: departmentForm.code.trim().toUpperCase() };
                handleAction(() => departmentForm.id ? departmentApi.update(departmentForm.id, payload) : departmentApi.create(payload), departmentForm.id ? 'Department updated successfully.' : 'Department created successfully.', () => setDepartmentForm(initialDepartment), 'Department save failed.');
              }}>
                <FormInput label="Department Name" value={departmentForm.name} onChange={(e) => setDepartmentForm({ ...departmentForm, name: e.target.value })} required />
                <FormInput label="Code" value={departmentForm.code} onChange={(e) => setDepartmentForm({ ...departmentForm, code: e.target.value.toUpperCase() })} required />
                <div className="md:col-span-2 flex gap-3"><button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">{departmentForm.id ? 'Update' : 'Create'}</button><button type="button" onClick={() => setDepartmentForm(initialDepartment)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
              </form>
              <div className="mt-5"><DataTable columns={[{ key: 'name', label: 'Name' }, { key: 'code', label: 'Code' }, { key: 'actions', label: 'Actions', render: (row) => (<div className="flex gap-2"><button className="text-teal-700" onClick={() => setDepartmentForm(row)}>Edit</button><button className="text-red-600" onClick={() => handleAction(() => departmentApi.remove(row.id), 'Department deleted successfully.', undefined, 'Department delete failed.')}>Delete</button></div>) }]} rows={departments} /></div>
            </SectionCard>

            <SectionCard title="Campus Announcements" subtitle="Post platform-wide, student-only, or faculty-only notifications.">
              <form className="grid gap-4" onSubmit={(event) => {
                event.preventDefault();
                const payload = { title: announcementForm.title.trim(), message: announcementForm.message.trim(), audience: announcementForm.audience };
                handleAction(() => announcementApi.create(payload), 'Announcement published successfully.', () => setAnnouncementForm(initialAnnouncement), 'Announcement publish failed.');
              }}>
                <FormInput label="Title" value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} required />
                <FormInput label="Audience" as="select" value={announcementForm.audience} onChange={(e) => setAnnouncementForm({ ...announcementForm, audience: e.target.value })} options={[{ value: 'ALL', label: 'All Users' }, { value: 'STUDENT', label: 'Students' }, { value: 'FACULTY', label: 'Faculty' }]} />
                <FormInput label="Message" as="textarea" rows="4" value={announcementForm.message} onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })} required />
                <button className="w-fit rounded-2xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white">Publish Announcement</button>
              </form>
              <div className="mt-5"><DataTable columns={[{ key: 'title', label: 'Title' }, { key: 'audience', label: 'Audience' }, { key: 'createdBy', label: 'Created By' }, { key: 'createdAt', label: 'Created At', render: (row) => formatDateTime(row.createdAt) }]} rows={announcements} /></div>
            </SectionCard>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <SectionCard title="Students" subtitle="Create, update, and remove student records.">
              <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const payload = { ...studentForm, departmentId: Number(studentForm.departmentId), batchYear: Number(studentForm.batchYear) }; handleAction(() => studentForm.id ? studentApi.update(studentForm.id, payload) : studentApi.create(payload), studentForm.id ? 'Student updated successfully.' : 'Student created successfully.', () => setStudentForm(initialStudent), 'Student save failed.'); }}>
                <FormInput label="Name" value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} required />
                <FormInput label="Email" type="email" value={studentForm.email} onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })} required />
                <FormInput label="Password (optional for update)" type="password" value={studentForm.password} onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })} />
                <FormInput label="Roll Number" value={studentForm.rollNumber} onChange={(e) => setStudentForm({ ...studentForm, rollNumber: e.target.value })} required />
                <FormInput label="Department" as="select" value={studentForm.departmentId} onChange={(e) => setStudentForm({ ...studentForm, departmentId: e.target.value })} options={[{ value: '', label: 'Select department' }, ...departmentOptions]} required />
                <FormInput label="Batch Year" type="number" value={studentForm.batchYear} onChange={(e) => setStudentForm({ ...studentForm, batchYear: e.target.value })} required />
                <div className="md:col-span-2 flex gap-3"><button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">{studentForm.id ? 'Update' : 'Create'} Student</button><button type="button" onClick={() => setStudentForm(initialStudent)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
              </form>
              <div className="mt-5"><DataTable columns={[{ key: 'name', label: 'Name' }, { key: 'rollNumber', label: 'Roll Number' }, { key: 'departmentName', label: 'Department' }, { key: 'batchYear', label: 'Batch' }, { key: 'actions', label: 'Actions', render: (row) => (<div className="flex gap-2"><button className="text-teal-700" onClick={() => setStudentForm({ ...row, password: '' })}>Edit</button><button className="text-red-600" onClick={() => handleAction(() => studentApi.remove(row.id), 'Student deleted successfully.', undefined, 'Student delete failed.')}>Delete</button></div>) }]} rows={students} /></div>
            </SectionCard>

            <SectionCard title="Faculty" subtitle="Manage teaching staff and their departments.">
              <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const payload = { ...facultyForm, departmentId: Number(facultyForm.departmentId) }; handleAction(() => facultyForm.id ? facultyApi.update(facultyForm.id, payload) : facultyApi.create(payload), facultyForm.id ? 'Faculty updated successfully.' : 'Faculty created successfully.', () => setFacultyForm(initialFaculty), 'Faculty save failed.'); }}>
                <FormInput label="Name" value={facultyForm.name} onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })} required />
                <FormInput label="Email" type="email" value={facultyForm.email} onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })} required />
                <FormInput label="Password (optional for update)" type="password" value={facultyForm.password} onChange={(e) => setFacultyForm({ ...facultyForm, password: e.target.value })} />
                <FormInput label="Employee Code" value={facultyForm.employeeCode} onChange={(e) => setFacultyForm({ ...facultyForm, employeeCode: e.target.value })} required />
                <FormInput label="Designation" value={facultyForm.designation} onChange={(e) => setFacultyForm({ ...facultyForm, designation: e.target.value })} required />
                <FormInput label="Department" as="select" value={facultyForm.departmentId} onChange={(e) => setFacultyForm({ ...facultyForm, departmentId: e.target.value })} options={[{ value: '', label: 'Select department' }, ...departmentOptions]} required />
                <div className="md:col-span-2 flex gap-3"><button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">{facultyForm.id ? 'Update' : 'Create'} Faculty</button><button type="button" onClick={() => setFacultyForm(initialFaculty)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
              </form>
              <div className="mt-5"><DataTable columns={[{ key: 'name', label: 'Name' }, { key: 'employeeCode', label: 'Code' }, { key: 'designation', label: 'Designation' }, { key: 'departmentName', label: 'Department' }, { key: 'actions', label: 'Actions', render: (row) => (<div className="flex gap-2"><button className="text-teal-700" onClick={() => setFacultyForm({ ...row, password: '' })}>Edit</button><button className="text-red-600" onClick={() => handleAction(() => facultyApi.remove(row.id), 'Faculty deleted successfully.', undefined, 'Faculty delete failed.')}>Delete</button></div>) }]} rows={faculty} /></div>
            </SectionCard>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <SectionCard title="Courses" subtitle="Define courses and assign faculty owners.">
              <form className="grid gap-4 md:grid-cols-2" onSubmit={handleCourseSubmit}>
                <FormInput label="Course Code" value={courseForm.courseCode} onChange={(e) => setCourseForm({ ...courseForm, courseCode: e.target.value.toUpperCase() })} required />
                <FormInput label="Title" value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} required />
                <FormInput label="Credits" type="number" min="1" value={courseForm.credits} onChange={(e) => setCourseForm({ ...courseForm, credits: e.target.value })} required />
                <FormInput label="Department" as="select" value={courseForm.departmentId} onChange={(e) => setCourseForm({ ...courseForm, departmentId: e.target.value })} options={[{ value: '', label: 'Select department' }, ...departmentOptions]} required />
                <FormInput label="Assigned Faculty" as="select" value={courseForm.facultyId} onChange={(e) => setCourseForm({ ...courseForm, facultyId: e.target.value })} options={facultyOptions} />
                {courseError ? <p className="md:col-span-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{courseError}</p> : null}
                <div className="md:col-span-2 flex gap-3"><button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">{courseForm.id ? 'Update' : 'Create'} Course</button><button type="button" onClick={() => { setCourseForm(initialCourse); setCourseError(''); }} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
              </form>
              <div className="mt-5"><DataTable columns={[{ key: 'courseCode', label: 'Code' }, { key: 'title', label: 'Title' }, { key: 'departmentName', label: 'Department' }, { key: 'facultyName', label: 'Faculty' }, { key: 'actions', label: 'Actions', render: (row) => (<div className="flex gap-2"><button className="text-teal-700" onClick={() => editCourse(row)}>Edit</button><button className="text-red-600" onClick={() => handleAction(() => courseApi.remove(row.id), 'Course deleted successfully.', undefined, 'Course delete failed.')}>Delete</button></div>) }]} rows={courses} /></div>
            </SectionCard>

            <SectionCard title="Schedules" subtitle="Organize the class timetable and classroom allocation.">
              <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => { event.preventDefault(); const payload = { ...scheduleForm, courseId: Number(scheduleForm.courseId), facultyId: Number(scheduleForm.facultyId) }; handleAction(() => scheduleForm.id ? scheduleApi.update(scheduleForm.id, payload) : scheduleApi.create(payload), scheduleForm.id ? 'Schedule updated successfully.' : 'Schedule created successfully.', () => setScheduleForm(initialSchedule), 'Schedule save failed.'); }}>
                <FormInput label="Course" as="select" value={scheduleForm.courseId} onChange={(e) => setScheduleForm({ ...scheduleForm, courseId: e.target.value })} options={[{ value: '', label: 'Select course' }, ...courseOptions]} required />
                <FormInput label="Faculty" as="select" value={scheduleForm.facultyId} onChange={(e) => setScheduleForm({ ...scheduleForm, facultyId: e.target.value })} options={[{ value: '', label: 'Select faculty' }, ...faculty.map((item) => ({ value: item.id, label: item.name }))]} required />
                <FormInput label="Day" as="select" value={scheduleForm.dayOfWeek} onChange={(e) => setScheduleForm({ ...scheduleForm, dayOfWeek: e.target.value })} options={['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'].map((day) => ({ value: day, label: day }))} />
                <FormInput label="Room" value={scheduleForm.roomNumber} onChange={(e) => setScheduleForm({ ...scheduleForm, roomNumber: e.target.value })} required />
                <FormInput label="Start Time" type="time" value={scheduleForm.startTime} onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })} required />
                <FormInput label="End Time" type="time" value={scheduleForm.endTime} onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })} required />
                <div className="md:col-span-2 flex gap-3"><button className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">{scheduleForm.id ? 'Update' : 'Create'} Schedule</button><button type="button" onClick={() => setScheduleForm(initialSchedule)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button></div>
              </form>
              <div className="mt-5"><DataTable columns={[{ key: 'courseCode', label: 'Course' }, { key: 'facultyName', label: 'Faculty' }, { key: 'dayOfWeek', label: 'Day' }, { key: 'roomNumber', label: 'Room' }, { key: 'startTime', label: 'Start' }, { key: 'endTime', label: 'End' }, { key: 'actions', label: 'Actions', render: (row) => (<div className="flex gap-2"><button className="text-teal-700" onClick={() => setScheduleForm(row)}>Edit</button><button className="text-red-600" onClick={() => handleAction(() => scheduleApi.remove(row.id), 'Schedule deleted successfully.', undefined, 'Schedule delete failed.')}>Delete</button></div>) }]} rows={schedules} /></div>
            </SectionCard>
          </div>

          <SectionCard title="System Users" subtitle="View all user accounts, roles, and approval status.">
            <DataTable columns={[{ key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role' }, { key: 'status', label: 'Status' }]} rows={users} />
          </SectionCard>
        </>
      )}
    </DashboardLayout>
  );
}
