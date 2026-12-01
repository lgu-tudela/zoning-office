import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, Trash2, ShieldAlert } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { PROJECT_CATEGORIES } from '../config/fees';
import { fetchAllFeeRulesAdmin, saveFeeRule, deleteFeeRule } from '../services/feeService';
import { useAuth } from '../hooks/useAuth';
import { formatPHP } from '../utils/formatters';

const EMPTY_RULE = {
  project_category: PROJECT_CATEGORIES[0],
  minimum_cost: '0',
  maximum_cost: '',
  min_inclusive: true,
  max_inclusive: true,
  base_fee: '0',
  formula_type: 'fixed',
  formula_value: '0',
  excess_threshold: '0',
  description: '',
  is_active: true,
};

export default function FeeManagement() {
  const { isAdmin } = useAuth();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_RULE);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAllFeeRulesAdmin();
      setRules(data);
    } catch (err) {
      setError(err.message || 'Failed to load fee rules.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(EMPTY_RULE);
    setModalOpen(true);
  };

  const openEdit = (rule) => {
    setForm({
      ...rule,
      minimum_cost: String(rule.minimum_cost ?? 0),
      maximum_cost: rule.maximum_cost === null ? '' : String(rule.maximum_cost),
      base_fee: String(rule.base_fee ?? 0),
      formula_value: String(rule.formula_value ?? 0),
      excess_threshold: String(rule.excess_threshold ?? 0),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        minimum_cost: Number(form.minimum_cost || 0),
        maximum_cost: form.maximum_cost === '' ? null : Number(form.maximum_cost),
        base_fee: Number(form.base_fee || 0),
        formula_value: Number(form.formula_value || 0),
        excess_threshold: Number(form.excess_threshold || 0),
      };
      await saveFeeRule(payload);
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to save fee rule.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin || !window.confirm('Delete this fee rule?')) return;
    try {
      await deleteFeeRule(id);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to delete fee rule.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Fee Schedule Management</h1>
          <p className="text-sm text-slate-600">
            View and configure project categories and fee brackets used by the portal calculator.
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Fee Rule</span>
          </Button>
        )}
      </div>

      {!isAdmin && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-center gap-2.5">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            Read-only mode: Only users with the <strong>Administrator</strong> role may modify fee
            computation rules.
          </span>
        </div>
      )}

      {error && <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>}

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="p-8">
            <LoadingSpinner label="Loading fee rules..." />
          </div>
        ) : rules.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No custom fee rules in database yet. Run <code>supabase/seed.sql</code> to import the
            initial schedule or add rules above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Range</th>
                  <th className="px-4 py-3">Base Fee</th>
                  <th className="px-4 py-3">Formula</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Status</th>
                  {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rules.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{r.project_category}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {formatPHP(r.minimum_cost)} –{' '}
                      {r.maximum_cost != null ? formatPHP(r.maximum_cost) : 'Above'}
                    </td>
                    <td className="px-4 py-3 font-medium">{formatPHP(r.base_fee)}</td>
                    <td className="px-4 py-3 font-mono">{r.formula_type}</td>
                    <td className="px-4 py-3 text-slate-600">{r.description}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          r.is_active
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {r.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <Button variant="secondary" size="sm" onClick={() => openEdit(r)}>
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(r.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    )}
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
        title={form.id ? 'Edit Fee Rule' : 'Add Fee Rule'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormInput
            label="Project Category"
            name="project_category"
            as="select"
            value={form.project_category}
            onChange={(e) => setForm({ ...form, project_category: e.target.value })}
            options={PROJECT_CATEGORIES.filter(
              (c) => c !== 'Alteration/Expansion' && c !== 'Zoning Certification (Other Certification)'
            )}
          />
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              label="Minimum Cost (₱)"
              name="minimum_cost"
              type="number"
              min="0"
              value={form.minimum_cost}
              onChange={(e) => setForm({ ...form, minimum_cost: e.target.value })}
              required
            />
            <FormInput
              label="Maximum Cost (₱, blank = no cap)"
              name="maximum_cost"
              type="number"
              min="0"
              value={form.maximum_cost}
              onChange={(e) => setForm({ ...form, maximum_cost: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormInput
              label="Base Fee (₱)"
              name="base_fee"
              type="number"
              min="0"
              step="0.01"
              value={form.base_fee}
              onChange={(e) => setForm({ ...form, base_fee: e.target.value })}
              required
            />
            <FormInput
              label="Formula Type"
              name="formula_type"
              as="select"
              value={form.formula_type}
              onChange={(e) => setForm({ ...form, formula_type: e.target.value })}
              options={[
                { value: 'fixed', label: 'Fixed Base Fee' },
                { value: 'base_plus_excess_per_mille', label: 'Base + Excess Rate' },
              ]}
            />
          </div>
          {form.formula_type === 'base_plus_excess_per_mille' && (
            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="Excess Threshold (₱)"
                name="excess_threshold"
                type="number"
                min="0"
                value={form.excess_threshold}
                onChange={(e) => setForm({ ...form, excess_threshold: e.target.value })}
              />
              <FormInput
                label="Rate (0.001 = 1/10 of 1%)"
                name="formula_value"
                type="number"
                step="0.0001"
                value={form.formula_value}
                onChange={(e) => setForm({ ...form, formula_value: e.target.value })}
              />
            </div>
          )}
          <FormInput
            label="Rule Description"
            name="description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="e.g., Over ₱200,000: ₱500 + 1/10 of 1% of excess over ₱200,000"
            required
          />
          <div className="flex flex-wrap gap-4 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.min_inclusive)}
                onChange={(e) => setForm({ ...form, min_inclusive: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />
              <span>Minimum Inclusive (&ge;)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.max_inclusive)}
                onChange={(e) => setForm({ ...form, max_inclusive: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />
              <span>Maximum Inclusive (&le;)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.is_active)}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-forest-700"
              />
              <span>Active</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Rule'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
