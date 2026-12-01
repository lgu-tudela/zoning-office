import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  fetchRequirements,
  fetchServices,
  saveRequirement,
  deleteRequirement,
} from '../services/catalogService';

const EMPTY_FORM = {
  service_id: '',
  requirement_name: '',
  description: '',
  sub_items_text: '',
  is_required: true,
  is_active: true,
};

export default function RequirementsManagement() {
  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [reqs, svcs] = await Promise.all([fetchRequirements(true), fetchServices(true)]);
      setItems(reqs);
      setServices(svcs);
    } catch (err) {
      setError(err.message || 'Failed to load requirements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, service_id: services[0]?.id || '' });
    setModalOpen(true);
  };

  const openEdit = (req) => {
    setForm({
      ...req,
      service_id: req.service_id || '',
      sub_items_text: Array.isArray(req.sub_items) ? req.sub_items.join('\n') : '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { sub_items_text, ...rest } = form;
      const payload = {
        ...rest,
        service_id: rest.service_id || null,
        sub_items: sub_items_text
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await saveRequirement(payload);
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to save requirement.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (req) => {
    try {
      await saveRequirement({ ...req, is_active: !req.is_active });
      await load();
    } catch (err) {
      setError(err.message || 'Unable to update requirement status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this requirement?')) return;
    try {
      await deleteRequirement(id);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to delete requirement.');
    }
  };

  const serviceNameById = Object.fromEntries(services.map((s) => [s.id, s.service_name]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Requirements Management</h1>
          <p className="text-sm text-slate-600">
            Add, edit, enable, or disable documentary requirements and assign them to services.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Requirement</span>
        </Button>
      </div>

      {error && <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>}

      {loading ? (
        <LoadingSpinner label="Loading requirements..." />
      ) : items.length === 0 ? (
        <Card className="text-center text-sm text-slate-500 py-10">
          No database requirements yet. Add requirements above to override the built-in checklist.
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((req) => (
            <Card key={req.id} padding="p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">{req.requirement_name}</h2>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        req.is_active
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {req.is_active ? 'Enabled' : 'Disabled'}
                    </span>
                    <span className="rounded-full bg-forest-50 px-2 py-0.5 text-[11px] font-medium text-forest-800">
                      {req.is_required ? 'Required' : 'Optional'}
                    </span>
                  </div>
                  {req.description && <p className="text-xs text-slate-600">{req.description}</p>}
                  {req.service_id && (
                    <p className="text-xs text-slate-500">
                      Service: {serviceNameById[req.service_id] || 'Assigned Service'}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button variant="secondary" size="sm" onClick={() => handleToggleActive(req)}>
                    {req.is_active ? 'Disable' : 'Enable'}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => openEdit(req)}>
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(req.id)}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Requirement' : 'Add Requirement'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormInput
            label="Assigned Service (Optional)"
            name="service_id"
            as="select"
            value={form.service_id}
            onChange={(e) => setForm({ ...form, service_id: e.target.value })}
            options={[
              { value: '', label: 'General / All Zoning Services' },
              ...services.map((s) => ({ value: s.id, label: s.service_name })),
            ]}
          />
          <FormInput
            label="Requirement Name"
            name="requirement_name"
            value={form.requirement_name}
            onChange={(e) => setForm({ ...form, requirement_name: e.target.value })}
            required
          />
          <FormInput
            label="Description"
            name="description"
            as="textarea"
            rows={2}
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <FormInput
            label="Sub-items (one per line, optional)"
            name="sub_items_text"
            as="textarea"
            rows={3}
            value={form.sub_items_text}
            onChange={(e) => setForm({ ...form, sub_items_text: e.target.value })}
            placeholder="Deed of Sale&#10;Certificate of Title"
          />
          <div className="flex flex-wrap gap-5 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.is_required)}
                onChange={(e) => setForm({ ...form, is_required: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />
              <span>Mandatory Requirement</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.is_active)}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />
              <span>Enabled</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Requirement'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
