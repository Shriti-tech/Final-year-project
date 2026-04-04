import { useEffect, useMemo, useState } from 'react';
import { courseApi, examApi, examWorkflowApi, studentApi } from '../../api/campusApi';
import FormInput from '../../components/FormInput';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { studentNav } from './studentNav';
import { formatApiError, formatDate, formatDateTime } from '../../utils/formatters';

export default function StudentExamsPage() {
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [answerSheetFile, setAnswerSheetFile] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [profileRes, coursesRes, examsRes, papersRes, submissionsRes] = await Promise.all([
        studentApi.getMe(),
        courseApi.getAll(),
        examApi.getMineStudent(),
        examWorkflowApi.studentQuestionPapers(),
        examWorkflowApi.studentSubmissions()
      ]);

      setProfile(profileRes.data);
      setCourses(coursesRes.data);
      setExams(examsRes.data);
      setQuestionPapers(papersRes.data);
      setSubmissions(submissionsRes.data);
      setError('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to load student exam workspace.'));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!selectedExamId && exams.length) {
      setSelectedExamId(String(exams[0].id));
    }
  }, [exams, selectedExamId]);

  const examOptions = useMemo(
    () => [{ value: '', label: 'Select exam' }, ...exams.map((exam) => ({ value: String(exam.id), label: `${exam.examName} - ${exam.departmentName}` }))],
    [exams]
  );

  const availableCourses = useMemo(() => {
    if (!profile?.departmentId) return [];
    return courses.filter((course) => String(course.departmentId) === String(profile.departmentId));
  }, [courses, profile]);

  useEffect(() => {
    if (!selectedCourseId && availableCourses.length) {
      setSelectedCourseId(String(availableCourses[0].id));
    }
  }, [availableCourses, selectedCourseId]);

  const courseOptions = useMemo(
    () => [{ value: '', label: 'Select course' }, ...availableCourses.map((course) => ({ value: String(course.id), label: `${course.courseCode} - ${course.title}` }))],
    [availableCourses]
  );

  const existingSubmission = useMemo(() => {
    if (!selectedExamId || !selectedCourseId) return null;
    return submissions.find(
      (submission) => String(submission.examId) === String(selectedExamId) && String(submission.courseId) === String(selectedCourseId)
    ) || null;
  }, [selectedCourseId, selectedExamId, submissions]);

  const relevantPapers = useMemo(() => {
    if (!selectedExamId) return [];
    return questionPapers.filter((paper) => String(paper.examId) === String(selectedExamId));
  }, [questionPapers, selectedExamId]);

  const selectedExam = exams.find((exam) => String(exam.id) === String(selectedExamId));
  const selectedCourse = availableCourses.find((course) => String(course.id) === String(selectedCourseId));

  const downloadBlob = (blobData, fileName) => {
    const blob = new Blob([blobData]);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const downloadQuestionPaper = async (paper) => {
    try {
      const response = await examWorkflowApi.downloadQuestionPaper(paper.id);
      downloadBlob(response.data, paper.questionPaperOriginalName || 'question-paper.pdf');
    } catch (err) {
      setError(formatApiError(err, 'Unable to download question paper.'));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedExamId || !selectedCourseId) {
      setError('Please select both exam and course before uploading.');
      return;
    }
    if (existingSubmission) {
      setError('You have already submitted the answer sheet for this course.');
      return;
    }
    if (!answerSheetFile) {
      setError('Please choose an answer sheet file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('examId', selectedExamId);
    formData.append('courseId', selectedCourseId);
    formData.append('file', answerSheetFile);

    try {
      setSubmitting(true);
      await examWorkflowApi.submitAnswerSheet(formData);
      setMessage('Answer sheet submitted successfully.');
      setAnswerSheetFile(null);
      const fileInput = document.getElementById('student-answer-sheet-input');
      if (fileInput) fileInput.value = '';
      await loadData();
    } catch (err) {
      setError(formatApiError(err, 'Unable to submit answer sheet.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Student Exams" subtitle="A dedicated space to review exam schedules, question papers, and submit your answer sheet once." navItems={studentNav}>
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Department Exams" value={exams.length} accent="bg-sky-500" />
        <StatCard label="Visible Papers" value={questionPapers.length} accent="bg-orange-500" />
        <StatCard label="My Submissions" value={submissions.length} accent="bg-teal-500" />
        <StatCard label="Available Courses" value={availableCourses.length} accent="bg-violet-500" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <SectionCard title="Submit Answer Sheet" subtitle="Choose the exam and course carefully. One submission is allowed per exam and course.">
          <form className="grid gap-4 lg:grid-cols-2" onSubmit={handleSubmit}>
            <FormInput label="Exam" as="select" value={selectedExamId} onChange={(event) => setSelectedExamId(event.target.value)} options={examOptions} />
            <FormInput label="Course" as="select" value={selectedCourseId} onChange={(event) => setSelectedCourseId(event.target.value)} options={courseOptions} />
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 lg:col-span-2">
              <span>Answer Sheet (PDF or Image)</span>
              <input
                id="student-answer-sheet-input"
                type="file"
                accept=".pdf,image/*"
                disabled={Boolean(existingSubmission)}
                onChange={(event) => setAnswerSheetFile(event.target.files?.[0] ?? null)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:cursor-not-allowed disabled:bg-slate-100"
              />
            </label>
            <div className="lg:col-span-2 rounded-3xl bg-slate-50 p-4 text-sm text-slate-600">
              <p><span className="font-semibold text-slate-800">Selected exam:</span> {selectedExam ? `${selectedExam.examName} on ${formatDate(selectedExam.examDate)}` : 'Choose an exam to continue.'}</p>
              <p className="mt-2"><span className="font-semibold text-slate-800">Selected course:</span> {selectedCourse ? `${selectedCourse.courseCode} - ${selectedCourse.title}` : 'Choose a course to continue.'}</p>
              {existingSubmission ? (
                <p className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-amber-700">You have already submitted your answer sheet for this course. Current status: {existingSubmission.status}.</p>
              ) : (
                <p className="mt-3 text-slate-500">The system will automatically route your submission to the faculty assigned to this course.</p>
              )}
            </div>
            <button
              type="submit"
              disabled={submitting || Boolean(existingSubmission)}
              className="lg:col-span-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {existingSubmission ? 'Already Submitted' : submitting ? 'Submitting...' : 'Submit Answer Sheet'}
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Question Papers" subtitle="Question papers become visible after the exam date according to the workflow rules.">
          {relevantPapers.length ? (
            <div className="space-y-4">
              {relevantPapers.map((paper) => (
                <div key={paper.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-lg font-semibold text-slate-900">{paper.courseCode} - {paper.courseTitle}</p>
                      <p className="mt-1 text-sm text-slate-500">Uploaded by {paper.facultyName} for {paper.examName}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.22em] text-slate-400">Published {formatDateTime(paper.uploadedAt)}</p>
                    </div>
                    <button onClick={() => downloadQuestionPaper(paper)} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
                      Download PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No question papers are visible for the selected exam yet.</p>
          )}
        </SectionCard>
      </div>

      <SectionCard title="Submission Tracker" subtitle="Review your submitted answer sheets and their evaluation status without crowding the rest of the dashboard.">
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Exam</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Course</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Faculty</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Submitted</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {submissions.length ? submissions.map((submission) => (
                <tr key={submission.id}>
                  <td className="px-4 py-3 text-slate-600">{submission.examName}</td>
                  <td className="px-4 py-3 text-slate-600">{submission.courseCode} - {submission.courseTitle}</td>
                  <td className="px-4 py-3 text-slate-600">{submission.facultyName}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDateTime(submission.submittedAt)}</td>
                  <td className="px-4 py-3 text-slate-600">{submission.status}</td>
                </tr>
              )) : (
                <tr>
                  <td className="px-4 py-6 text-slate-500" colSpan="5">No answer sheets submitted yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </DashboardLayout>
  );
}

