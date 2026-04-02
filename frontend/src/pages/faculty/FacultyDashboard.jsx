import { useEffect, useState } from 'react';
import {
  announcementApi,
  attendanceApi,
  courseApi,
  facultyApi,
  markApi,
  scheduleApi,
  studentApi
} from '../../api/campusApi';
import DataTable from '../../components/DataTable';
import FormInput from '../../components/FormInput';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { formatApiError, formatDateTime } from '../../utils/formatters';

const initialAttendance = { studentId: '', courseId: '', attendanceDate: '', present: true };
const initialMark = { studentId: '', courseId: '', assessmentName: '', score: '', maxScore: '', grade: 'A' };
const initialAnnouncement = { title: '', message: '', audience: 'STUDENT' };

export default function FacultyDashboard() {
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [attendanceForm, setAttendanceForm] = useState(initialAttendance);
  const [markForm, setMarkForm] = useState(initialMark);
  const [announcementForm, setAnnouncementForm] = useState(initialAnnouncement);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [profileRes, coursesRes, studentsRes, schedulesRes, announcementsRes] = await Promise.all([
        facultyApi.getMe(),
        courseApi.getMine(),
        studentApi.getAll(),
        scheduleApi.getMine(),
        announcementApi.getMine()
      ]);
      setProfile(profileRes.data);
      setCourses(coursesRes.data);
      setStudents(studentsRes.data);
      setSchedules(schedulesRes.data);
      setAnnouncements(announcementsRes.data);
    } catch (err) {
      setError(formatApiError(err, 'Unable to load faculty dashboard data.'));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (action, successMessage, reset) => {
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(successMessage);
      reset?.();
      await loadData();
    } catch (err) {
      setError(formatApiError(err, 'Request failed.'));
    }
  };

  const courseOptions = [{ value: '', label: 'Select course' }, ...courses.map((course) => ({ value: course.id, label: `${course.courseCode} - ${course.title}` }))];
  const studentOptions = [{ value: '', label: 'Select student' }, ...students.map((student) => ({ value: student.id, label: `${student.rollNumber} - ${student.name}` }))];

  return (
    <DashboardLayout
      title="Faculty Workspace"
      subtitle="Manage assigned courses, attendance, grades, and announcements from one focused teaching dashboard."
    >
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Assigned Courses" value={courses.length} accent="bg-teal-500" />
        <StatCard label="Students" value={students.length} accent="bg-orange-500" />
        <StatCard label="Schedule Slots" value={schedules.length} accent="bg-sky-500" />
        <StatCard label="Announcements" value={announcements.length} accent="bg-violet-500" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard title="Faculty Profile" subtitle="Your academic assignment details.">
          {profile ? (
            <div className="grid gap-4 rounded-3xl bg-white p-5 md:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Name</p>
                <p className="mt-2 font-semibold text-slate-800">{profile.name}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Designation</p>
                <p className="mt-2 font-semibold text-slate-800">{profile.designation}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Department</p>
                <p className="mt-2 font-semibold text-slate-800">{profile.departmentName}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Employee Code</p>
                <p className="mt-2 font-semibold text-slate-800">{profile.employeeCode}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Loading profile...</p>
          )}
        </SectionCard>

        <SectionCard title="Assigned Courses" subtitle="Courses currently mapped to your faculty account.">
          <DataTable
            columns={[
              { key: 'courseCode', label: 'Code' },
              { key: 'title', label: 'Title' },
              { key: 'credits', label: 'Credits' },
              { key: 'departmentName', label: 'Department' }
            ]}
            rows={courses}
          />
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Mark Attendance" subtitle="Create daily attendance entries for students in your assigned courses.">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => {
            event.preventDefault();
            handleAction(
              () => attendanceApi.create({ ...attendanceForm, studentId: Number(attendanceForm.studentId), courseId: Number(attendanceForm.courseId) }),
              'Attendance recorded successfully.',
              () => setAttendanceForm(initialAttendance)
            );
          }}>
            <FormInput label="Course" as="select" value={attendanceForm.courseId} onChange={(e) => setAttendanceForm({ ...attendanceForm, courseId: e.target.value })} options={courseOptions} required />
            <FormInput label="Student" as="select" value={attendanceForm.studentId} onChange={(e) => setAttendanceForm({ ...attendanceForm, studentId: e.target.value })} options={studentOptions} required />
            <FormInput label="Date" type="date" value={attendanceForm.attendanceDate} onChange={(e) => setAttendanceForm({ ...attendanceForm, attendanceDate: e.target.value })} required />
            <FormInput label="Status" as="select" value={String(attendanceForm.present)} onChange={(e) => setAttendanceForm({ ...attendanceForm, present: e.target.value === 'true' })} options={[{ value: 'true', label: 'Present' }, { value: 'false', label: 'Absent' }]} />
            <button className="md:col-span-2 w-fit rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">Save Attendance</button>
          </form>
        </SectionCard>

        <SectionCard title="Upload Marks" subtitle="Record grades and internal assessments for your students.">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => {
            event.preventDefault();
            handleAction(
              () => markApi.create({ ...markForm, studentId: Number(markForm.studentId), courseId: Number(markForm.courseId), score: Number(markForm.score), maxScore: Number(markForm.maxScore) }),
              'Marks uploaded successfully.',
              () => setMarkForm(initialMark)
            );
          }}>
            <FormInput label="Course" as="select" value={markForm.courseId} onChange={(e) => setMarkForm({ ...markForm, courseId: e.target.value })} options={courseOptions} required />
            <FormInput label="Student" as="select" value={markForm.studentId} onChange={(e) => setMarkForm({ ...markForm, studentId: e.target.value })} options={studentOptions} required />
            <FormInput label="Assessment" value={markForm.assessmentName} onChange={(e) => setMarkForm({ ...markForm, assessmentName: e.target.value })} required />
            <FormInput label="Grade" value={markForm.grade} onChange={(e) => setMarkForm({ ...markForm, grade: e.target.value.toUpperCase() })} required />
            <FormInput label="Score" type="number" step="0.01" value={markForm.score} onChange={(e) => setMarkForm({ ...markForm, score: e.target.value })} required />
            <FormInput label="Max Score" type="number" step="0.01" value={markForm.maxScore} onChange={(e) => setMarkForm({ ...markForm, maxScore: e.target.value })} required />
            <button className="md:col-span-2 w-fit rounded-2xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white">Save Marks</button>
          </form>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <SectionCard title="Post Announcement" subtitle="Share updates with students, faculty, or the whole campus.">
          <form className="grid gap-4" onSubmit={(event) => {
            event.preventDefault();
            handleAction(
              () => announcementApi.create(announcementForm),
              'Announcement published successfully.',
              () => setAnnouncementForm(initialAnnouncement)
            );
          }}>
            <FormInput label="Title" value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} required />
            <FormInput label="Audience" as="select" value={announcementForm.audience} onChange={(e) => setAnnouncementForm({ ...announcementForm, audience: e.target.value })} options={[
              { value: 'ALL', label: 'All Users' },
              { value: 'STUDENT', label: 'Students' },
              { value: 'FACULTY', label: 'Faculty' }
            ]} />
            <FormInput label="Message" as="textarea" rows="5" value={announcementForm.message} onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })} required />
            <button className="w-fit rounded-2xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white">Publish</button>
          </form>
        </SectionCard>

        <SectionCard title="Teaching Timetable" subtitle="Your assigned teaching schedule.">
          <DataTable
            columns={[
              { key: 'courseCode', label: 'Course' },
              { key: 'courseTitle', label: 'Title' },
              { key: 'dayOfWeek', label: 'Day' },
              { key: 'startTime', label: 'Start' },
              { key: 'endTime', label: 'End' },
              { key: 'roomNumber', label: 'Room' }
            ]}
            rows={schedules}
          />
        </SectionCard>
      </div>

      <SectionCard title="Announcements Feed" subtitle="Recent notices visible to your role.">
        <DataTable
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'audience', label: 'Audience' },
            { key: 'createdBy', label: 'Created By' },
            { key: 'createdAt', label: 'Published', render: (row) => formatDateTime(row.createdAt) }
          ]}
          rows={announcements}
        />
      </SectionCard>
    </DashboardLayout>
  );
}
