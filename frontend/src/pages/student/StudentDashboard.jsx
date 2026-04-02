import { useEffect, useMemo, useState } from 'react';
import {
  announcementApi,
  attendanceApi,
  courseApi,
  markApi,
  scheduleApi,
  studentApi
} from '../../api/campusApi';
import DataTable from '../../components/DataTable';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { formatApiError, formatDateTime } from '../../utils/formatters';

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profileRes, attendanceRes, marksRes, announcementsRes, schedulesRes] = await Promise.all([
          studentApi.getMe(),
          attendanceApi.getMine(),
          markApi.getMine(),
          announcementApi.getMine(),
          scheduleApi.getAll(),
          courseApi.getAll()
        ]);
        setProfile(profileRes.data);
        setAttendance(attendanceRes.data);
        setMarks(marksRes.data);
        setAnnouncements(announcementsRes.data);
        setSchedules(schedulesRes.data);
      } catch (err) {
        setError(formatApiError(err, 'Unable to load student dashboard data.'));
      }
    };

    loadData();
  }, []);

  const attendancePercentage = useMemo(() => {
    if (!attendance.length) return '0%';
    const presentCount = attendance.filter((item) => item.present).length;
    return `${Math.round((presentCount / attendance.length) * 100)}%`;
  }, [attendance]);

  const relevantSchedules = useMemo(() => {
    const studentCourseIds = new Set(marks.map((mark) => mark.courseId));
    attendance.forEach((item) => studentCourseIds.add(item.courseId));
    return schedules.filter((schedule) => studentCourseIds.size === 0 || studentCourseIds.has(schedule.courseId));
  }, [attendance, marks, schedules]);

  return (
    <DashboardLayout
      title="Student Portal"
      subtitle="Track attendance, review marks, follow the class timetable, and stay updated with campus announcements."
    >
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Attendance Rate" value={attendancePercentage} accent="bg-teal-500" />
        <StatCard label="Marks Uploaded" value={marks.length} accent="bg-orange-500" />
        <StatCard label="Timetable Slots" value={relevantSchedules.length} accent="bg-sky-500" />
        <StatCard label="Announcements" value={announcements.length} accent="bg-violet-500" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard title="Student Profile" subtitle="Your registered campus details.">
          {profile ? (
            <div className="grid gap-4 rounded-3xl bg-white p-5 md:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Name</p>
                <p className="mt-2 font-semibold text-slate-800">{profile.name}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Roll Number</p>
                <p className="mt-2 font-semibold text-slate-800">{profile.rollNumber}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Department</p>
                <p className="mt-2 font-semibold text-slate-800">{profile.departmentName}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Batch Year</p>
                <p className="mt-2 font-semibold text-slate-800">{profile.batchYear}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Loading profile...</p>
          )}
        </SectionCard>

        <SectionCard title="Attendance Overview" subtitle="Review your subject-wise attendance logs.">
          <DataTable
            columns={[
              { key: 'courseCode', label: 'Course' },
              { key: 'courseTitle', label: 'Title' },
              { key: 'attendanceDate', label: 'Date' },
              { key: 'present', label: 'Status', render: (row) => row.present ? 'Present' : 'Absent' }
            ]}
            rows={attendance}
            emptyText="No attendance records have been published yet."
          />
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <SectionCard title="Marks and Grades" subtitle="Latest academic performance uploaded by faculty.">
          <DataTable
            columns={[
              { key: 'courseCode', label: 'Course' },
              { key: 'assessmentName', label: 'Assessment' },
              { key: 'score', label: 'Score' },
              { key: 'maxScore', label: 'Max Score' },
              { key: 'grade', label: 'Grade' }
            ]}
            rows={marks}
            emptyText="No marks are available yet."
          />
        </SectionCard>

        <SectionCard title="Timetable" subtitle="Class schedule based on your active course records.">
          <DataTable
            columns={[
              { key: 'courseCode', label: 'Course' },
              { key: 'courseTitle', label: 'Title' },
              { key: 'facultyName', label: 'Faculty' },
              { key: 'dayOfWeek', label: 'Day' },
              { key: 'startTime', label: 'Start' },
              { key: 'endTime', label: 'End' },
              { key: 'roomNumber', label: 'Room' }
            ]}
            rows={relevantSchedules}
            emptyText="Your timetable will appear once course schedules are available."
          />
        </SectionCard>
      </div>

      <SectionCard title="Announcements" subtitle="Notices visible to students and all-campus audiences.">
        <DataTable
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'message', label: 'Message' },
            { key: 'createdBy', label: 'Posted By' },
            { key: 'createdAt', label: 'Published', render: (row) => formatDateTime(row.createdAt) }
          ]}
          rows={announcements}
          emptyText="No announcements available right now."
        />
      </SectionCard>
    </DashboardLayout>
  );
}
