import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { fetchServices, saveService, deleteService } from '../services/catalogService';

const EMPTY_FORM = {
  service_name: '',
  slug: '',
  description: '',
  requirements: '',
  fees_description: '',
  processing_time: '3-5 minutes',
  can_apply_online: true,
  is_active: true,
};

export default function ServicesManagement() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchServices(true);
      setServices(data);
    } catch (err) {
      setError(err.message || 'Failed to load services.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (svc) => {
    setForm({ ...EMPTY_FORM, ...svc });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        slug:
          form.slug?.trim() ||
          form.service_name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, ''),
      };
      await saveService(payload);
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      await deleteService(id);
      await load();
    } catch (err) {
      setError(err.message || 'Unable to delete service.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Services Management</h1>
          <p className="text-sm text-slate-600">
            Configure Municipal Zoning Office services displayed on the public portal.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Service</span>
        </Button>
      </div>

      {error && <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>}

      {loading ? (
        <LoadingSpinner label="Loading services..." />
      ) : services.length === 0 ? (
        <Card className="text-center text-sm text-slate-500 py-10">
          No database services configured yet. Run <code>supabase/seed.sql</code> or click “Add
          Service”.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((svc) => (
            <Card key={svc.id} className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900">{svc.service_name}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      svc.is_active
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {svc.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{svc.description}</p>
                <p className="text-xs text-slate-500">
                  <strong>Processing Time:</strong> {svc.processing_time}
                </p>
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <Button variant="secondary" size="sm" onClick={() => openEdit(svc)}>
                  <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(svc.id)}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Service' : 'Add Zoning Service'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormInput
            label="Service Name"
            name="service_name"
            value={form.service_name}
            onChange={(e) => setForm({ ...form, service_name: e.target.value })}
            required
          />
          <FormInput
            label="Description"
            name="description"
            as="textarea"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <FormInput
            label="Requirements Summary"
            name="requirements"
            as="textarea"
            rows={2}
            value={form.requirements || ''}
            onChange={(e) => setForm({ ...form, requirements: e.target.value })}
          />
          <FormInput
            label="Fees Description"
            name="fees_description"
            value={form.fees_description || ''}
            onChange={(e) => setForm({ ...form, fees_description: e.target.value })}
          />
          <FormInput
            label="Processing Time"
            name="processing_time"
            value={form.processing_time || ''}
            onChange={(e) => setForm({ ...form, processing_time: e.target.value })}
          />
          <div className="flex flex-wrap gap-5 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.can_apply_online)}
                onChange={(e) => setForm({ ...form, can_apply_online: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />
              <span>Online Application Enabled</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.is_active)}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />
              <span>Active (Visible on Public Portal)</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Service'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
