import { useEffect, useMemo, useState } from 'react';
import {
  announcementApi,
  attendanceApi,
  complaintApi,
  courseApi,
  examApi,
  examWorkflowApi,
  markApi,
  scheduleApi,
  studentApi
} from '../../api/campusApi';
import DataTable from '../../components/DataTable';
import FormInput from '../../components/FormInput';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { formatApiError, formatDate, formatDateTime } from '../../utils/formatters';

const monthLabelFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: 'numeric'
});

const initialComplaint = { subject: '', message: '' };
const initialSubmission = { examId: '', courseId: '', file: null };

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [complaintForm, setComplaintForm] = useState(initialComplaint);
  const [submissionForm, setSubmissionForm] = useState(initialSubmission);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      const [profileRes, attendanceRes, marksRes, announcementsRes, schedulesRes, complaintsRes, coursesRes, examsRes, questionPapersRes, submissionsRes] = await Promise.all([
        studentApi.getMe(),
        attendanceApi.getMine(),
        markApi.getMine(),
        announcementApi.getMine(),
        scheduleApi.getAll(),
        complaintApi.getMine(),
        courseApi.getAll(),
        examApi.getMineStudent(),
        examWorkflowApi.studentQuestionPapers(),
        examWorkflowApi.studentSubmissions()
      ]);
      setProfile(profileRes.data);
      setAttendance(attendanceRes.data);
      setMarks(marksRes.data);
      setAnnouncements(announcementsRes.data);
      setSchedules(schedulesRes.data);
      setComplaints(complaintsRes.data);
      setAllCourses(coursesRes.data);
      setExams(examsRes.data);
      setQuestionPapers(questionPapersRes.data);
      setSubmissions(submissionsRes.data);
      setError('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to load student dashboard data.'));
    }
  };

  useEffect(() => {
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
    return Array.from(grouped.values()).sort((left, right) => left.monthKey.localeCompare(right.monthKey)).map((item) => ({ ...item, percentage: item.total ? Math.round((item.present / item.total) * 100) : 0 }));
  }, [attendance]);

  const strongestMonth = monthlyAttendance.reduce((best, current) => {
    if (!best || current.percentage > best.percentage) return current;
    return best;
  }, null);

  const availableCourses = useMemo(() => {
    if (!profile) return [];
    return allCourses.filter((course) => course.departmentId === profile.departmentId);
  }, [allCourses, profile]);

  const courseOptions = [{ value: '', label: 'Select course' }, ...availableCourses.map((course) => ({ value: String(course.id), label: `${course.courseCode} - ${course.title}` }))];
  const examOptions = [{ value: '', label: 'Select exam' }, ...exams.map((exam) => ({ value: String(exam.id), label: `${exam.examName} (${formatDate(exam.examDate)})` }))];

  const relevantSchedules = useMemo(() => {
    const studentCourseIds = new Set(availableCourses.map((course) => course.id));
    return schedules.filter((schedule) => studentCourseIds.size === 0 || studentCourseIds.has(schedule.courseId));
  }, [availableCourses, schedules]);

  const resultRows = useMemo(() => {
    return submissions.map((submission) => {
      const mark = marks.find((item) => item.examId === submission.examId && item.courseId === submission.courseId);
      return {
        ...submission,
        score: submission.score ?? mark?.score ?? null,
        maxScore: submission.maxScore ?? mark?.maxScore ?? null,
        grade: submission.grade ?? mark?.grade ?? null,
        questionPaperId: submission.questionPaperId,
        questionPaperOriginalName: submission.questionPaperOriginalName,
        questionPaperVisible: submission.questionPaperVisible
      };
    });
  }, [marks, submissions]);

  const submitComplaint = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      await complaintApi.create({ subject: complaintForm.subject.trim(), message: complaintForm.message.trim() });
      setMessage('Complaint submitted successfully. Admin will review it soon.');
      setComplaintForm(initialComplaint);
      await loadData();
    } catch (err) {
      setError(formatApiError(err, 'Unable to submit complaint.'));
    }
  };

  const submitAnswerSheet = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('examId', submissionForm.examId);
      formData.append('courseId', submissionForm.courseId);
      formData.append('file', submissionForm.file);
      await examWorkflowApi.submitAnswerSheet(formData);
      setMessage('Answer sheet submitted successfully and routed to the correct faculty.');
      setSubmissionForm(initialSubmission);
      await loadData();
    } catch (err) {
      setError(formatApiError(err, 'Unable to submit answer sheet.'));
    }
  };

  const downloadBlob = async (request, fileName) => {
    try {
      const response = await request();
      const blob = new Blob([response.data]);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(formatApiError(err, 'Unable to download file.'));
    }
  };

  return (
    <DashboardLayout title="Student Exam Portal" subtitle="Submit answer sheets, track evaluation results, and access question papers after the exam date while still keeping up with attendance and announcements.">
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Attendance Rate" value={attendancePercentage} accent="bg-teal-500" />
        <StatCard label="Department Exams" value={exams.length} accent="bg-sky-500" />
        <StatCard label="Submissions" value={submissions.length} accent="bg-orange-500" />
        <StatCard label="Results Published" value={resultRows.filter((item) => item.score !== null).length} accent="bg-violet-500" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard title="Student Profile" subtitle="Your registered department drives which exams and courses are available.">
          {profile ? (
            <div className="grid gap-4 rounded-3xl bg-white p-5 md:grid-cols-2">
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Name</p><p className="mt-2 font-semibold text-slate-800">{profile.name}</p></div>
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Roll Number</p><p className="mt-2 font-semibold text-slate-800">{profile.rollNumber}</p></div>
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Department</p><p className="mt-2 font-semibold text-slate-800">{profile.departmentName}</p></div>
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Batch Year</p><p className="mt-2 font-semibold text-slate-800">{profile.batchYear}</p></div>
            </div>
          ) : <p className="text-sm text-slate-500">Loading profile...</p>}
        </SectionCard>

        <SectionCard title="Submit Answer Sheet" subtitle="Choose the exam and course carefully. The system routes your submission to the faculty assigned to that course.">
          <form className="grid gap-4" onSubmit={submitAnswerSheet}>
            <FormInput label="Exam" as="select" value={submissionForm.examId} onChange={(e) => setSubmissionForm({ ...submissionForm, examId: e.target.value })} options={examOptions} required />
            <FormInput label="Course" as="select" value={submissionForm.courseId} onChange={(e) => setSubmissionForm({ ...submissionForm, courseId: e.target.value })} options={courseOptions} required />
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <span>Answer Sheet (PDF / Image)</span>
              <input type="file" accept="application/pdf,image/png,image/jpeg,image/jpg" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800" onChange={(e) => setSubmissionForm({ ...submissionForm, file: e.target.files?.[0] || null })} required />
            </label>
            <button disabled={!submissionForm.file} className="w-fit rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:bg-slate-300">Submit Answer Sheet</button>
          </form>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <SectionCard title="My Results" subtitle="See course-wise marks after faculty evaluation and download the visible question paper when allowed.">
          <DataTable
            columns={[
              { key: 'examName', label: 'Exam' },
              { key: 'courseCode', label: 'Course' },
              { key: 'status', label: 'Submission Status' },
              { key: 'score', label: 'Marks', render: (row) => row.score === null ? 'Pending' : `${row.score}/${row.maxScore ?? 100}` },
              { key: 'grade', label: 'Grade' },
              {
                key: 'paper',
                label: 'Question Paper',
                render: (row) => row.questionPaperId && row.questionPaperVisible ? <button className="text-sky-700" onClick={() => downloadBlob(() => examWorkflowApi.downloadQuestionPaper(row.questionPaperId), row.questionPaperOriginalName || 'question-paper.pdf')}>Download</button> : 'Locked'
              },
              {
                key: 'sheet',
                label: 'My Submission',
                render: (row) => <button className="text-teal-700" onClick={() => downloadBlob(() => examWorkflowApi.downloadSubmission(row.id), row.originalFileName || 'answer-sheet')}>Download</button>
              }
            ]}
            rows={resultRows}
            emptyText="Your submitted answer sheets and results will appear here."
          />
        </SectionCard>

        <SectionCard title="Visible Question Papers" subtitle="Question papers become visible only on or after the exam date.">
          <DataTable
            columns={[
              { key: 'examName', label: 'Exam' },
              { key: 'courseCode', label: 'Course' },
              { key: 'examDate', label: 'Exam Date', render: (row) => formatDate(row.examDate) },
              {
                key: 'download',
                label: 'Download',
                render: (row) => <button className="text-sky-700" onClick={() => downloadBlob(() => examWorkflowApi.downloadQuestionPaper(row.id), row.questionPaperOriginalName || 'question-paper.pdf')}>Question Paper</button>
              }
            ]}
            rows={questionPapers}
            emptyText="Question papers will appear here after their exam dates."
          />
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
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

        <SectionCard title="Timetable and Announcements" subtitle="Keep track of classes and notices alongside your exam workflow.">
          <div className="space-y-6">
            <DataTable columns={[
              { key: 'courseCode', label: 'Course' },
              { key: 'facultyName', label: 'Faculty' },
              { key: 'dayOfWeek', label: 'Day' },
              { key: 'startTime', label: 'Start' },
              { key: 'endTime', label: 'End' },
              { key: 'roomNumber', label: 'Room' }
            ]} rows={relevantSchedules} emptyText="Your timetable will appear here once schedules are available." />
            <DataTable columns={[
              { key: 'title', label: 'Announcement' },
              { key: 'createdBy', label: 'Posted By' },
              { key: 'createdAt', label: 'Published', render: (row) => formatDateTime(row.createdAt) }
            ]} rows={announcements} emptyText="No announcements available right now." />
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <SectionCard title="Complaint / Feedback" subtitle="Raise issues directly with the admin team.">
          <form className="grid gap-4" onSubmit={submitComplaint}>
            <FormInput label="Subject" value={complaintForm.subject} onChange={(e) => setComplaintForm({ ...complaintForm, subject: e.target.value })} required />
            <FormInput label="Message" as="textarea" rows="5" value={complaintForm.message} onChange={(e) => setComplaintForm({ ...complaintForm, message: e.target.value })} required />
            <button className="w-fit rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">Submit Complaint</button>
          </form>
        </SectionCard>

        <SectionCard title="Complaint Status" subtitle="Track admin responses and resolution progress.">
          <DataTable columns={[
            { key: 'subject', label: 'Subject' },
            { key: 'status', label: 'Status' },
            { key: 'adminResponse', label: 'Response' },
            { key: 'updatedAt', label: 'Updated', render: (row) => formatDateTime(row.updatedAt) }
          ]} rows={complaints} emptyText="No complaints submitted yet." />
        </SectionCard>
      </div>
    </DashboardLayout>
  );
}
