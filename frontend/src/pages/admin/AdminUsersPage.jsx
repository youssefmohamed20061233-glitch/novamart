import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatDate } from '../../utils/format';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/common/Spinner';
import Badge from '../../components/common/Badge';

export default function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/admin/users')
      .then((res) => {
        if (active) setUsers(res.data.users || []);
      })
      .catch((err) => {
        if (active) toast.error(err.message || 'Failed to load users.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [toast]);

  return (
    <div className="space-y-6">
      <div>
        <h1 id="admin-users-heading" className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Registered Users
        </h1>
        <p className="mt-1 text-sm text-slate-500">View customer and administrator accounts</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-16">
            <Spinner label="Loading users..." />
          </div>
        ) : (
          <div tabIndex={0} role="region" aria-labelledby="admin-users-heading" className="table-wrapper">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Orders</th>
                  <th className="px-5 py-3">Reviews</th>
                  <th className="px-5 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={u.role === 'ADMIN' ? 'indigo' : 'emerald'}>{u.role}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {[u.city, u.country].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {u._count?.orders ?? 0}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{u._count?.reviews ?? 0}</td>
                    <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                      {formatDate(u.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
