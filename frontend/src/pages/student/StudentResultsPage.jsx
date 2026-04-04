import { useEffect, useMemo, useState } from 'react';
import { examWorkflowApi, markApi } from '../../api/campusApi';
import DataTable from '../../components/DataTable';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { studentNav } from './studentNav';
import { formatApiError, formatDateTime } from '../../utils/formatters';

export default function StudentResultsPage() {
  const [marks, setMarks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [questionPapers, setQuestionPapers] = useState([]);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [marksRes, submissionsRes, papersRes] = await Promise.all([
        markApi.getMine(),
        examWorkflowApi.studentSubmissions(),
        examWorkflowApi.studentQuestionPapers()
      ]);
      setMarks(marksRes.data);
      setSubmissions(submissionsRes.data);
      setQuestionPapers(papersRes.data);
      setError('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to load student results.'));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const marksAverage = useMemo(() => {
    if (!marks.length) return '--';
    const total = marks.reduce((sum, item) => sum + Number(item.score || 0), 0);
    return `${Math.round(total / marks.length)}%`;
  }, [marks]);

  const evaluatedCount = submissions.filter((item) => item.status === 'EVALUATED').length;

  const paperByCompositeKey = useMemo(
    () => Object.fromEntries(questionPapers.map((paper) => [`${paper.examId}-${paper.courseId}`, paper])),
    [questionPapers]
  );

  const downloadFile = async (type, item) => {
    try {
      const response = type === 'paper'
        ? await examWorkflowApi.downloadQuestionPaper(item.id)
        : await examWorkflowApi.downloadSubmission(item.id);
      const blob = new Blob([response.data]);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = type === 'paper' ? (item.questionPaperOriginalName || 'question-paper.pdf') : (item.originalFileName || 'answer-sheet');
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(formatApiError(err, type === 'paper' ? 'Unable to download question paper.' : 'Unable to download answer sheet.'));
    }
  };

  const rows = submissions.map((submission) => {
    const mark = marks.find((item) => String(item.examId) === String(submission.examId) && String(item.courseId) === String(submission.courseId));
    const paper = paperByCompositeKey[`${submission.examId}-${submission.courseId}`];
    return {
      ...submission,
      score: mark?.score,
      grade: mark?.grade,
      questionPaper: paper || null
    };
  });

  return (
    <DashboardLayout title="My Results" subtitle="A dedicated results page for evaluated submissions, marks, grades, and released question papers." navItems={studentNav}>
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Published Results" value={marks.length} accent="bg-sky-500" />
        <StatCard label="Evaluated Sheets" value={evaluatedCount} accent="bg-teal-500" />
        <StatCard label="Average Score" value={marksAverage} accent="bg-orange-500" />
        <StatCard label="Released Papers" value={questionPapers.length} accent="bg-violet-500" />
      </div>

      <SectionCard title="Result Ledger" subtitle="Every evaluated course appears here with quick access to your question paper and submission.">
        <DataTable
          columns={[
            { key: 'examName', label: 'Exam' },
            { key: 'courseTitle', label: 'Course', render: (row) => `${row.courseCode} - ${row.courseTitle}` },
            { key: 'status', label: 'Submission Status' },
            { key: 'score', label: 'Marks', render: (row) => row.score ?? 'Pending' },
            { key: 'grade', label: 'Grade', render: (row) => row.grade ?? 'Pending' },
            { key: 'submittedAt', label: 'Submitted', render: (row) => formatDateTime(row.submittedAt) },
            {
              key: 'paper',
              label: 'Question Paper',
              render: (row) => row.questionPaper ? (
                <button className="text-sky-700" onClick={() => downloadFile('paper', row.questionPaper)}>Download</button>
              ) : 'Not released'
            },
            {
              key: 'answerSheet',
              label: 'My Submission',
              render: (row) => (
                <button className="text-sky-700" onClick={() => downloadFile('submission', row)}>Download</button>
              )
            }
          ]}
          rows={rows}
          emptyText="Your evaluated submissions will appear here once faculty publish marks."
        />
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <SectionCard title="Marks Summary" subtitle="A cleaner summary of the marks already available in the system.">
          <DataTable
            columns={[
              { key: 'examName', label: 'Exam' },
              { key: 'courseTitle', label: 'Course', render: (row) => `${row.courseCode} - ${row.courseTitle}` },
              { key: 'score', label: 'Marks' },
              { key: 'maxScore', label: 'Max Score' },
              { key: 'grade', label: 'Grade' }
            ]}
            rows={marks}
            emptyText="No marks published yet."
          />
        </SectionCard>

        <SectionCard title="Evaluation Status" subtitle="Track which answer sheets are still waiting for faculty evaluation.">
          <DataTable
            columns={[
              { key: 'examName', label: 'Exam' },
              { key: 'courseTitle', label: 'Course', render: (row) => `${row.courseCode} - ${row.courseTitle}` },
              { key: 'facultyName', label: 'Faculty' },
              { key: 'status', label: 'Status' },
              { key: 'submittedAt', label: 'Submitted', render: (row) => formatDateTime(row.submittedAt) }
            ]}
            rows={submissions}
            emptyText="No submissions found yet."
          />
        </SectionCard>
      </div>
    </DashboardLayout>
  );
}

