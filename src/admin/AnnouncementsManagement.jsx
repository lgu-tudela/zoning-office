import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import {
  fetchAllAnnouncementsAdmin,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../services/announcementService';
import { formatDateTime } from '../utils/formatters';

const EMPTY_FORM = {
  title: '',
  content: '',
  is_published: false,
};

export default function AnnouncementsManagement() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAllAnnouncementsAdmin();
      setItems(data);
    } catch (err) {
      setError(err.message || 'Failed to load announcements.');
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

  const openEdit = (item) => {
    setForm(item);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (form.id) {
        const { id, created_at, updated_at, ...rest } = form;
        await updateAnnouncement(id, rest);
      } else {
        await createAnnouncement(form);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to save announcement.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item) => {
    try {
      await updateAnnouncement(item.id, {
        is_published: !item.is_published,
        published_at: !item.is_published ? new Date().toISOString() : item.published_at,
      });
      await load();
    } catch (err) {
      setError(err.message || 'Failed to update publish status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await deleteAnnouncement(id);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to delete announcement.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Announcements Management</h1>
          <p className="text-sm text-slate-600">
            Create, edit, publish, or unpublish notices displayed on the public portal.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Announcement</span>
        </Button>
      </div>

      {error && <Card className="border-red-200 bg-red-50 text-sm text-red-800">{error}</Card>}

      {loading ? (
        <LoadingSpinner label="Loading announcements..." />
      ) : items.length === 0 ? (
        <Card className="text-center text-sm text-slate-500 py-10">
          No announcements created yet.
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.is_published
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-line">{item.content}</p>
                  <p className="text-xs text-slate-400">
                    Updated {formatDateTime(item.updated_at)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleTogglePublish(item)}
                  >
                    {item.is_published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Publish</span>
                      </>
                    )}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => openEdit(item)}>
                    <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(item.id)}>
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
        title={form.id ? 'Edit Announcement' : 'Create Announcement'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormInput
            label="Title"
            name="announcement_title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <FormInput
            label="Content"
            name="announcement_content"
            as="textarea"
            rows={5}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            required
          />
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.is_published)}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-forest-700"
            />
            <span>Publish immediately on public portal</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Announcement'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
