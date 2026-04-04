import { useEffect, useState } from 'react';
import { examApi, examWorkflowApi } from '../../api/campusApi';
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

function deriveGrade(score) {
  const value = Number(score);
  if (value >= 90) return 'A+';
  if (value >= 80) return 'A';
  if (value >= 70) return 'B';
  if (value >= 60) return 'C';
  if (value >= 50) return 'D';
  return 'F';
}

export default function FacultyExamChecksPage() {
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [draftMarks, setDraftMarks] = useState({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadExams = async () => {
    try {
      const { data } = await examApi.getMineFaculty();
      setExams(data);
      if (!selectedExamId && data.length) {
        setSelectedExamId(String(data[0].id));
      }
    } catch (err) {
      setError(formatApiError(err, 'Unable to load faculty exams.'));
    }
  };

  const loadSubmissions = async (examId) => {
    if (!examId) {
      setSubmissions([]);
      return;
    }
    try {
      const { data } = await examWorkflowApi.facultySubmissions(Number(examId));
      setSubmissions(data);
      setDraftMarks(Object.fromEntries(data.map((item) => [item.id, item.score ?? ''])));
      setError('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to load exam submissions.'));
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  useEffect(() => {
    loadSubmissions(selectedExamId);
  }, [selectedExamId]);

  const downloadSubmission = async (submission) => {
    try {
      const response = await examWorkflowApi.downloadSubmission(submission.id);
      const blob = new Blob([response.data]);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = submission.originalFileName || 'answer-sheet';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(formatApiError(err, 'Unable to download answer sheet.'));
    }
  };

  const saveMarks = async (submission) => {
    const marks = Number(draftMarks[submission.id]);
    if (Number.isNaN(marks)) {
      setError('Please enter valid marks before saving.');
      return;
    }
    try {
      await examWorkflowApi.evaluateSubmission(submission.id, {
        score: marks,
        maxScore: 100,
        grade: deriveGrade(marks)
      });
      setMessage('Marks saved successfully.');
      await loadSubmissions(selectedExamId);
    } catch (err) {
      setError(formatApiError(err, 'Unable to save marks.'));
    }
  };

  const examOptions = [{ value: '', label: 'Select exam' }, ...exams.map((exam) => ({ value: String(exam.id), label: `${exam.examName} - ${exam.departmentName}` }))];

  return (
    <DashboardLayout title="Exam Checks" subtitle="Review routed submissions for your assigned courses and evaluate each student one by one." navItems={navItems}>
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Faculty Exams" value={exams.length} accent="bg-sky-500" />
        <StatCard label="Submissions" value={submissions.length} accent="bg-orange-500" />
        <StatCard label="Evaluated" value={submissions.filter((item) => item.status === 'EVALUATED').length} accent="bg-teal-500" />
      </div>

      <SectionCard title="Select Exam" subtitle="Only submissions mapped to your own course assignments appear here.">
        <div className="max-w-md">
          <FormInput label="Exam" as="select" value={selectedExamId} onChange={(e) => setSelectedExamId(e.target.value)} options={examOptions} />
        </div>
      </SectionCard>

      <SectionCard title="Student Submissions" subtitle="Download answer sheets, enter marks, and save evaluations.">
        <DataTable
          columns={[
            { key: 'studentName', label: 'Student' },
            { key: 'rollNumber', label: 'Roll Number' },
            { key: 'courseCode', label: 'Course' },
            { key: 'submittedAt', label: 'Submitted', render: (row) => formatDateTime(row.submittedAt) },
            { key: 'status', label: 'Status' },
            {
              key: 'sheet',
              label: 'Answer Sheet',
              render: (row) => <button className="text-sky-700" onClick={() => downloadSubmission(row)}>Download</button>
            },
            {
              key: 'marks',
              label: 'Marks',
              render: (row) => (
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={draftMarks[row.id] ?? ''}
                  onChange={(event) => setDraftMarks((current) => ({ ...current, [row.id]: event.target.value }))}
                  className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              )
            },
            {
              key: 'actions',
              label: 'Action',
              render: (row) => <button className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white" onClick={() => saveMarks(row)}>{row.status === 'EVALUATED' ? 'Update Marks' : 'Save Marks'}</button>
            }
          ]}
          rows={submissions}
          emptyText="No submissions routed to you for the selected exam yet."
        />
        {selectedExamId && exams.find((item) => String(item.id) === selectedExamId) ? (
          <p className="mt-4 text-sm text-slate-500">Selected exam date: {formatDate(exams.find((item) => String(item.id) === selectedExamId).examDate)}</p>
        ) : null}
      </SectionCard>
    </DashboardLayout>
  );
}
