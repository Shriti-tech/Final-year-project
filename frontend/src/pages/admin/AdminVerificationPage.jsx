import { useEffect, useState } from 'react';
import { adminApi } from '../../api/campusApi';
import DataTable from '../../components/DataTable';
import SectionCard from '../../components/SectionCard';
import DashboardLayout from '../../layouts/DashboardLayout';
import { formatApiError } from '../../utils/formatters';

const adminNav = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/verifications', label: 'Verifications' }
];

export default function AdminVerificationPage() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadPendingUsers = async () => {
    try {
      const { data } = await adminApi.pendingUsers();
      setPendingUsers(data);
      setError('');
    } catch (err) {
      setError(formatApiError(err, 'Unable to load pending registrations.'));
    }
  };

  useEffect(() => {
    loadPendingUsers();
  }, []);

  const updateStatus = async (userId, status) => {
    try {
      await adminApi.updateUserStatus(userId, status);
      setMessage(`User ${status.toLowerCase()} successfully.`);
      await loadPendingUsers();
    } catch (err) {
      setError(formatApiError(err, 'Unable to update user status.'));
    }
  };

  return (
    <DashboardLayout
      title="Registration Verification"
      subtitle="Review newly registered users and approve or reject access before they can enter the system."
      navItems={adminNav}
    >
      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}
      {message ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}
      <SectionCard title="Pending Accounts" subtitle="Only approved users can sign in and access dashboards.">
        <DataTable
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'email', label: 'Email' },
            { key: 'role', label: 'Role' },
            { key: 'status', label: 'Status' },
            {
              key: 'actions',
              label: 'Actions',
              render: (row) => (
                <div className="flex gap-2">
                  <button className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white" onClick={() => updateStatus(row.id, 'APPROVED')}>
                    Approve
                  </button>
                  <button className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white" onClick={() => updateStatus(row.id, 'REJECTED')}>
                    Reject
                  </button>
                </div>
              )
            }
          ]}
          rows={pendingUsers}
          emptyText="There are no pending registrations right now."
        />
      </SectionCard>
    </DashboardLayout>
  );
}
