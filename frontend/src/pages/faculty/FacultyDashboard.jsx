import { useEffect, useState } from 'react';
import {
  announcementApi,
  courseApi,
  examApi,
  examWorkflowApi,
  facultyApi
} from '../../api/campusApi';
import DataTable from '../../components/DataTable';
import FormInput from '../../components/FormInput';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { formatApiError, formatDate, formatDateTime } from '../../utils/formatters';

const navItems = [
  { to: '/faculty', label: 'My Exams / Courses' },
  { to: '/faculty/exam-checks', label: 'Exam Checks' }
];

const initialPaperForm = { examId: '', courseId: '', questionPaper: null, answerKey: null };
const initialAnnouncement = { title: '', message: '', audience: 'STUDENT' };

export default function FacultyDashboard() {
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [paperForm, setPaperForm] = useState(initialPaperForm);
  const [announcementForm, setAnnouncementForm] = useState(initialAnnouncement);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      const [profileRes, coursesRes, examsRes, papersRes, announcementsRes] = await Promise.all([
        facultyApi.getMe(),
        courseApi.getMine(),
        examApi.getMineFaculty(),
        examWorkflowApi.facultyQuestionPapers(),
        announcementApi.getMine()
      ]);
      setProfile(profileRes.data);
      setCourses(coursesRes.data);
      setExams(examsRes.data);
      setQuestionPapers(papersRes.data);
      setAnnouncements(announcementsRes.data);
      setError('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to load faculty exam workflow.'));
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
      afterAction?.();
      await loadData();
    } catch (err) {
      setError(formatApiError(err, 'Request failed.'));
    }
  };

  const downloadBlob = async (request, fallbackName) => {
    try {
      const response = await request();
      const blob = new Blob([response.data]);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fallbackName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(formatApiError(err, 'Unable to download file.'));
    }
  };

  const courseOptions = [{ value: '', label: 'Select course' }, ...courses.map((course) => ({ value: String(course.id), label: `${course.courseCode} - ${course.title}` }))];
  const examOptions = [{ value: '', label: 'Select exam' }, ...exams.map((exam) => ({ value: String(exam.id), label: `${exam.examName} (${exam.departmentName})` }))];

  return (
    <DashboardLayout title="Faculty Exam Workspace" subtitle="Upload question papers for your assigned courses, monitor department exams, and prepare for evaluation." navItems={navItems}>
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="My Courses" value={courses.length} accent="bg-teal-500" />
        <StatCard label="Department Exams" value={exams.length} accent="bg-sky-500" />
        <StatCard label="Uploaded Papers" value={questionPapers.length} accent="bg-orange-500" />
        <StatCard label="Announcements" value={announcements.length} accent="bg-violet-500" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <SectionCard title="Faculty Profile" subtitle="Department context used for department-based exam visibility.">
          {profile ? (
            <div className="grid gap-4 rounded-3xl bg-white p-5 md:grid-cols-2">
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Name</p><p className="mt-2 font-semibold text-slate-800">{profile.name}</p></div>
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Employee Code</p><p className="mt-2 font-semibold text-slate-800">{profile.employeeCode}</p></div>
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Department</p><p className="mt-2 font-semibold text-slate-800">{profile.departmentName}</p></div>
              <div><p className="text-xs uppercase tracking-[0.22em] text-slate-400">Designation</p><p className="mt-2 font-semibold text-slate-800">{profile.designation}</p></div>
            </div>
          ) : <p className="text-sm text-slate-500">Loading profile...</p>}
        </SectionCard>

        <SectionCard title="My Exams / My Courses" subtitle="Department exams are visible here, but uploads remain restricted to your assigned courses.">
          <DataTable
            columns={[
              { key: 'examName', label: 'Exam' },
              { key: 'departmentName', label: 'Department' },
              { key: 'examDate', label: 'Date', render: (row) => formatDate(row.examDate) },
              { key: 'status', label: 'Status' }
            ]}
            rows={exams}
            emptyText="No department exams have been created yet."
          />
          <div className="mt-5">
            <DataTable
              columns={[
                { key: 'courseCode', label: 'Course' },
                { key: 'title', label: 'Title' },
                { key: 'departmentName', label: 'Department' },
                { key: 'facultyName', label: 'Assigned Faculty' }
              ]}
              rows={courses}
              emptyText="No courses are assigned to you yet."
            />
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <SectionCard title="Upload Question Paper" subtitle="Upload a PDF question paper for one of your assigned courses. Answer key is optional.">
          <form className="grid gap-4" onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData();
            formData.append('examId', paperForm.examId);
            formData.append('courseId', paperForm.courseId);
            formData.append('questionPaper', paperForm.questionPaper);
            if (paperForm.answerKey) {
              formData.append('answerKey', paperForm.answerKey);
            }
            handleAction(() => examWorkflowApi.uploadQuestionPaper(formData), 'Question paper uploaded successfully.', () => setPaperForm(initialPaperForm));
          }}>
            <FormInput label="Exam" as="select" value={paperForm.examId} onChange={(e) => setPaperForm({ ...paperForm, examId: e.target.value })} options={examOptions} required />
            <FormInput label="Course" as="select" value={paperForm.courseId} onChange={(e) => setPaperForm({ ...paperForm, courseId: e.target.value })} options={courseOptions} required />
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <span>Question Paper (PDF)</span>
              <input type="file" accept="application/pdf" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800" onChange={(e) => setPaperForm({ ...paperForm, questionPaper: e.target.files?.[0] || null })} required />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <span>Answer Key (Optional PDF)</span>
              <input type="file" accept="application/pdf" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800" onChange={(e) => setPaperForm({ ...paperForm, answerKey: e.target.files?.[0] || null })} />
            </label>
            <div className="flex gap-3">
              <button disabled={!paperForm.questionPaper} className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:bg-slate-300">Upload Paper</button>
              <button type="button" onClick={() => setPaperForm(initialPaperForm)} className="rounded-2xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700">Reset</button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Uploaded Question Papers" subtitle="Review your uploads and download question papers or answer keys.">
          <DataTable
            columns={[
              { key: 'examName', label: 'Exam' },
              { key: 'courseCode', label: 'Course' },
              { key: 'questionPaperOriginalName', label: 'Question Paper' },
              { key: 'uploadedAt', label: 'Uploaded', render: (row) => formatDateTime(row.uploadedAt) },
              {
                key: 'actions',
                label: 'Actions',
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    <button className="text-teal-700" onClick={() => downloadBlob(() => examWorkflowApi.downloadQuestionPaper(row.id), row.questionPaperOriginalName || 'question-paper.pdf')}>Question Paper</button>
                    {row.answerKeyOriginalName ? <button className="text-sky-700" onClick={() => downloadBlob(() => examWorkflowApi.downloadAnswerKey(row.id), row.answerKeyOriginalName)}>Answer Key</button> : null}
                  </div>
                )
              }
            ]}
            rows={questionPapers}
            emptyText="No question papers uploaded yet."
          />
        </SectionCard>
      </div>

      <SectionCard title="Faculty Announcements" subtitle="Post updates for students while the exam workflow runs.">
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <form className="grid gap-4" onSubmit={(event) => {
            event.preventDefault();
            const payload = { title: announcementForm.title.trim(), message: announcementForm.message.trim(), audience: announcementForm.audience };
            handleAction(() => announcementApi.create(payload), 'Announcement posted successfully.', () => setAnnouncementForm(initialAnnouncement));
          }}>
            <FormInput label="Title" value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} required />
            <FormInput label="Audience" as="select" value={announcementForm.audience} onChange={(e) => setAnnouncementForm({ ...announcementForm, audience: e.target.value })} options={[{ value: 'STUDENT', label: 'Students only' }, { value: 'ALL', label: 'All users' }, { value: 'FACULTY', label: 'Faculty only' }]} />
            <FormInput label="Message" as="textarea" rows="5" value={announcementForm.message} onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })} required />
            <button className="w-fit rounded-2xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white">Post Announcement</button>
          </form>
          <DataTable
            columns={[
              { key: 'title', label: 'Title' },
              { key: 'audience', label: 'Audience' },
              { key: 'createdAt', label: 'Published', render: (row) => formatDateTime(row.createdAt) }
            ]}
            rows={announcements}
            emptyText="No announcements posted yet."
          />
        </div>
      </SectionCard>
    </DashboardLayout>
  );
}
