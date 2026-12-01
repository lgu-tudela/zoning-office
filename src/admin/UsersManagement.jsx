import React, { useEffect, useState, useCallback } from 'react';
import { ShieldCheck, UserPlus, Info } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  fetchAllStaffProfiles,
  upsertStaffProfile,
  updateStaffRole,
} from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/formatters';

const EMPTY_STAFF = {
  id: '',
  full_name: '',
  email: '',
  role: 'Zoning Staff',
  is_active: true,
};

export default function UsersManagement() {
  const { isAdmin, profile: currentUser } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_STAFF);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAllStaffProfiles();
      setProfiles(data);
    } catch (err) {
      setError(err.message || 'Failed to load staff profiles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) load();
    else setLoading(false);
  }, [isAdmin, load]);

  if (!isAdmin) {
    return (
      <Card className="border-red-200 bg-red-50 text-sm text-red-900">
        Access Restricted: Only authorized <strong>Administrator</strong> accounts can manage staff
        roles and access permissions.
      </Card>
    );
  }

  const handleLinkStaff = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await upsertStaffProfile({
        id: form.id.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        is_active: form.is_active,
      });
      setModalOpen(false);
      setForm(EMPTY_STAFF);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to link staff profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (staff) => {
    if (staff.id === currentUser?.id) {
      alert('You cannot deactivate your own currently signed-in Administrator account.');
      return;
    }
    try {
      await updateStaffRole(staff.id, { is_active: !staff.is_active });
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update staff status.');
    }
  };

  const handleChangeRole = async (staff, newRole) => {
    if (staff.id === currentUser?.id && newRole !== 'Administrator') {
      alert('You cannot demote your own currently signed-in Administrator account.');
      return;
    }
    try {
      await updateStaffRole(staff.id, { role: newRole });
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update staff role.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Account Management</h1>
          <p className="text-sm text-slate-600">
            Manage authorized Municipal Zoning Office staff roles and access control.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Link Staff User</span>
        </Button>
      </div>

      <div className="rounded-xl border border-forest-200 bg-forest-50 p-4 text-xs text-forest-900 flex items-start gap-2.5">
        <Info className="h-4 w-4 shrink-0 text-forest-700 mt-0.5" aria-hidden="true" />
        <span>
          Public account registration is disabled. To add new personnel, first create their login in{' '}
          <strong>Supabase Dashboard → Authentication → Users</strong>, then copy their User UUID
          and click <strong>Link Staff User</strong> to assign their role.
        </span>
      </div>

      {error && <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>}

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="p-8">
            <LoadingSpinner label="Loading staff accounts..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Added</th>
                  <th className="px-4 py-3 text-right">Access Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profiles.map((staff) => (
                  <tr key={staff.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-forest-700 shrink-0" aria-hidden="true" />
                      <span>{staff.full_name}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{staff.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={staff.role}
                        onChange={(e) => handleChangeRole(staff, e.target.value)}
                        aria-label={`Role for ${staff.full_name}`}
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                      >
                        <option value="Administrator">Administrator</option>
                        <option value="Zoning Staff">Zoning Staff</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          staff.is_active
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {staff.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(staff.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant={staff.is_active ? 'danger' : 'secondary'}
                        size="sm"
                        onClick={() => handleToggleActive(staff)}
                      >
                        {staff.is_active ? 'Suspend' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Link Authorized Staff Account"
      >
        <form onSubmit={handleLinkStaff} className="space-y-4">
          <FormInput
            label="Supabase Auth User UUID"
            name="staff_uuid"
            value={form.id}
            onChange={(e) => setForm({ ...form, id: e.target.value })}
            placeholder="e.g., 550e8400-e29b-41d4-a716-446655440000"
            required
          />
          <FormInput
            label="Full Name"
            name="staff_full_name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
          />
          <FormInput
            label="Email Address"
            name="staff_email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <FormInput
            label="Assigned Role"
            name="staff_role"
            as="select"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            options={['Zoning Staff', 'Administrator']}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Linking...' : 'Save Staff Profile'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
