import { useEffect, useMemo, useState } from 'react';
import { announcementApi, attendanceApi, scheduleApi, studentApi } from '../../api/campusApi';
import DataTable from '../../components/DataTable';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { studentNav } from './studentNav';
import { formatApiError, formatDateTime } from '../../utils/formatters';

const monthLabelFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: 'numeric'
});

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profileRes, attendanceRes, announcementsRes, schedulesRes] = await Promise.all([
          studentApi.getMe(),
          attendanceApi.getMine(),
          announcementApi.getMine(),
          scheduleApi.getAll()
        ]);
        setProfile(profileRes.data);
        setAttendance(attendanceRes.data);
        setAnnouncements(announcementsRes.data);
        setSchedules(schedulesRes.data);
        setError('');
      } catch (err) {
        setError(formatApiError(err, 'Unable to load student overview.'));
      }
    };

    loadData();
  }, []);

  const attendancePercentage = useMemo(() => {
    if (!attendance.length) return '0%';
    const presentCount = attendance.filter((item) => item.present).length;
    return `${Math.round((presentCount / attendance.length) * 100)}%`;
  }, [attendance]);

  const monthlyAttendance = useMemo(() => {
    if (!attendance.length) return [];
    const grouped = attendance.reduce((accumulator, item) => {
      const date = new Date(item.attendanceDate);
      if (Number.isNaN(date.getTime())) return accumulator;
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const entry = accumulator.get(monthKey) ?? {
        monthKey,
        label: monthLabelFormatter.format(new Date(date.getFullYear(), date.getMonth(), 1)),
        total: 0,
        present: 0,
        absent: 0
      };
      entry.total += 1;
      if (item.present) entry.present += 1;
      else entry.absent += 1;
      accumulator.set(monthKey, entry);
      return accumulator;
    }, new Map());

    return Array.from(grouped.values())
      .sort((left, right) => left.monthKey.localeCompare(right.monthKey))
      .map((item) => ({
        ...item,
        percentage: item.total ? Math.round((item.present / item.total) * 100) : 0
      }));
  }, [attendance]);

  const strongestMonth = monthlyAttendance.reduce((best, current) => {
    if (!best || current.percentage > best.percentage) return current;
    return best;
  }, null);

  return (
    <DashboardLayout title="Student Overview" subtitle="A cleaner overview page for profile, attendance, timetable, and announcements." navItems={studentNav}>
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Attendance Rate" value={attendancePercentage} accent="bg-teal-500" />
        <StatCard label="Attendance Records" value={attendance.length} accent="bg-sky-500" />
        <StatCard label="Timetable Slots" value={schedules.length} accent="bg-orange-500" />
        <StatCard label="Announcements" value={announcements.length} accent="bg-violet-500" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard title="Student Profile" subtitle="Your registered campus details.">
          {profile ? (
            <div className="grid gap-4 rounded-3xl bg-white p-5 md:grid-cols-2">
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Name</p><p className="mt-2 font-semibold text-slate-800">{profile.name}</p></div>
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Roll Number</p><p className="mt-2 font-semibold text-slate-800">{profile.rollNumber}</p></div>
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Department</p><p className="mt-2 font-semibold text-slate-800">{profile.departmentName}</p></div>
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Batch Year</p><p className="mt-2 font-semibold text-slate-800">{profile.batchYear}</p></div>
            </div>
          ) : <p className="text-sm text-slate-500">Loading profile...</p>}
        </SectionCard>

        <SectionCard title="Attendance Overview" subtitle="Review subject-wise attendance logs.">
          <DataTable columns={[
            { key: 'courseCode', label: 'Course' },
            { key: 'courseTitle', label: 'Title' },
            { key: 'attendanceDate', label: 'Date' },
            { key: 'present', label: 'Status', render: (row) => row.present ? 'Present' : 'Absent' }
          ]} rows={attendance} emptyText="No attendance records have been published yet." />
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <SectionCard title="Monthly Attendance Graph" subtitle="A month-by-month view of your present and absent records.">
          {monthlyAttendance.length ? (
            <div className="space-y-4">
              <div className="grid gap-4 rounded-3xl bg-white/80 p-5 md:grid-cols-3">
                <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Tracked Months</p><p className="mt-2 text-2xl font-semibold text-slate-800">{monthlyAttendance.length}</p></div>
                <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Best Month</p><p className="mt-2 text-2xl font-semibold text-slate-800">{strongestMonth ? strongestMonth.label : '--'}</p></div>
                <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Best Attendance</p><p className="mt-2 text-2xl font-semibold text-slate-800">{strongestMonth ? `${strongestMonth.percentage}%` : '--'}</p></div>
              </div>
              <div className="space-y-4 rounded-3xl bg-white p-5">
                {monthlyAttendance.map((month) => (
                  <div key={month.monthKey} className="space-y-2">
                    <div className="flex items-center justify-between gap-4 text-sm">
                      <div><p className="font-semibold text-slate-800">{month.label}</p><p className="text-slate-500">{month.present} present, {month.absent} absent</p></div>
                      <p className="text-base font-semibold text-teal-700">{month.percentage}%</p>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-teal-500 via-cyan-500 to-sky-500" style={{ width: `${month.percentage}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>
          ) : <p className="text-sm text-slate-500">The monthly attendance graph will appear once faculty mark attendance.</p>}
        </SectionCard>

        <SectionCard title="Timetable and Announcements" subtitle="See your schedule and the latest notices without crowding the rest of the portal.">
          <div className="space-y-6">
            <DataTable columns={[
              { key: 'courseCode', label: 'Course' },
              { key: 'facultyName', label: 'Faculty' },
              { key: 'dayOfWeek', label: 'Day' },
              { key: 'startTime', label: 'Start' },
              { key: 'endTime', label: 'End' },
              { key: 'roomNumber', label: 'Room' }
            ]} rows={schedules} emptyText="Your timetable will appear here once schedules are available." />
            <DataTable columns={[
              { key: 'title', label: 'Announcement' },
              { key: 'createdBy', label: 'Posted By' },
              { key: 'createdAt', label: 'Published', render: (row) => formatDateTime(row.createdAt) }
            ]} rows={announcements} emptyText="No announcements available right now." />
          </div>
        </SectionCard>
      </div>
    </DashboardLayout>
  );
}
