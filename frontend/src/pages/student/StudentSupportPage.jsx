import { useEffect, useState } from 'react';
import { complaintApi } from '../../api/campusApi';
import DataTable from '../../components/DataTable';
import FormInput from '../../components/FormInput';
import SectionCard from '../../components/SectionCard';
import StatCard from '../../components/StatCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { studentNav } from './studentNav';
import { formatApiError, formatDateTime } from '../../utils/formatters';

const initialForm = {
  subject: '',
  message: ''
};

export default function StudentSupportPage() {
  const [complaints, setComplaints] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadComplaints = async () => {
    try {
      const { data } = await complaintApi.getMine();
      setComplaints(data);
      setError('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to load your support requests.'));
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      setError('Please enter both a subject and a message for your complaint.');
      return;
    }

    try {
      setSubmitting(true);
      await complaintApi.create({
        subject: form.subject.trim(),
        message: form.message.trim()
      });
      setForm(initialForm);
      setMessage('Your complaint has been submitted successfully.');
      await loadComplaints();
    } catch (err) {
      setError(formatApiError(err, 'Unable to submit your complaint.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Student Support" subtitle="A focused page for complaints, issue tracking, and Admin Responses without crowding your academic views." navItems={studentNav}>
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total Complaints" value={complaints.length} accent="bg-sky-500" />
        <StatCard label="Open Issues" value={complaints.filter((item) => item.status !== 'RESOLVED').length} accent="bg-orange-500" />
        <StatCard label="Resolved" value={complaints.filter((item) => item.status === 'RESOLVED').length} accent="bg-teal-500" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <SectionCard title="Raise a Complaint" subtitle="Share an issue with the admin team and track the response here.">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <FormInput label="Subject" value={form.subject} onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))} placeholder="Issue with marks, schedule, portal access..." />
            <FormInput label="message" as="textarea" rows="7" value={form.message} onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))} placeholder="Describe the issue clearly so the admin can help quickly." />
            <button type="submit" disabled={submitting} className="w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300">
              {submitting ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Support Tracker" subtitle="See each complaint, its latest status, and the response provided by the admin team.">
          <DataTable
            columns={[
              { key: 'subject', label: 'Subject' },
              { key: 'status', label: 'Status' },
              { key: 'createdAt', label: 'Created', render: (row) => formatDateTime(row.createdAt) },
              { key: 'response', label: 'Admin Response', render: (row) => row.adminResponse || 'Awaiting response' }
            ]}
            rows={complaints}
            emptyText="No complaints submitted yet."
          />
        </SectionCard>
      </div>
    </DashboardLayout>
  );
}

