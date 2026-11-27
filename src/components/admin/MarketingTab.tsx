import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Bell, Plus, Edit, Trash, CheckCircle2, XCircle, Layout, Smartphone, Monitor, Calendar, Link as LinkIcon, Save, X, Megaphone, AlertCircle } from 'lucide-react';
import { Announcement } from '../../types';

export function MarketingTab() {
  const { announcements, addAnnouncement, updateAnnouncement, deleteAnnouncement } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editingAnn, setEditingAnn] = useState<Announcement | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [formData, setFormData] = useState<Partial<Announcement>>({
    type: 'banner', title: '', message: '', active: true, mobileOnly: false, desktopOnly: false
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title?.trim() || !formData.type) return;

    try {
      if (editingAnn) {
        await updateAnnouncement(editingAnn.id, {
          type: formData.type as Announcement['type'],
          title: formData.title.trim(),
          message: formData.message?.trim() || '',
          active: formData.active ?? true,
          link: formData.link?.trim() || undefined,
          mobileOnly: Boolean(formData.mobileOnly),
          desktopOnly: Boolean(formData.desktopOnly),
          startDate: formData.startDate || undefined,
          endDate: formData.endDate || undefined,
        });
        setFeedback({ message: 'Announcement updated and saved!', type: 'success' });
      } else {
        await addAnnouncement({
          id: `ann-${Date.now()}`,
          title: formData.title.trim(),
          message: formData.message?.trim() || '',
          type: formData.type as Announcement['type'],
          active: formData.active ?? true,
          link: formData.link?.trim() || undefined,
          mobileOnly: Boolean(formData.mobileOnly),
          desktopOnly: Boolean(formData.desktopOnly),
          startDate: formData.startDate || undefined,
          endDate: formData.endDate || undefined,
        });
        setFeedback({ message: 'New announcement published!', type: 'success' });
      }
      setTimeout(() => setFeedback(null), 3500);
      setIsEditing(false);
      setEditingAnn(null);
      setFormData({ type: 'banner', title: '', message: '', active: true, mobileOnly: false, desktopOnly: false });
    } catch (err: any) {
      setFeedback({ message: 'Failed to save announcement: ' + (err.message || String(err)), type: 'error' });
      setTimeout(() => setFeedback(null), 5000);
    }
  };

  const toggleStatus = async (ann: Announcement) => {
    try {
      const nextActive = !ann.active;
      await updateAnnouncement(ann.id, { active: nextActive });
      setFeedback({
        message: `Announcement "${ann.title}" ${nextActive ? 'activated' : 'paused'}.`,
        type: 'success'
      });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({ message: 'Failed to update status: ' + (err.message || String(err)), type: 'error' });
      setTimeout(() => setFeedback(null), 5000);
    }
  };

  const handleDelete = async (ann: Announcement) => {
    try {
      await deleteAnnouncement(ann.id);
      setFeedback({ message: `Announcement "${ann.title}" removed.`, type: 'success' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (err: any) {
      setFeedback({ message: 'Failed to delete announcement: ' + (err.message || String(err)), type: 'error' });
      setTimeout(() => setFeedback(null), 5000);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 flex items-center gap-3">
            <Megaphone className="w-8 h-8 text-orange-500" />
            Marketing &amp; Announcements
          </h1>
          <p className="text-zinc-500 mt-1">Manage top banners, promo popups, and site-wide notices.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingAnn(null);
            setFormData({ type: 'banner', title: '', message: '', active: true, mobileOnly: false, desktopOnly: false });
            setIsEditing(true);
          }}
          className="flex items-center gap-2 bg-zinc-900 text-white px-8 py-3 rounded-2xl font-black hover:bg-zinc-800 transition-all shadow-lg active:scale-95 cursor-pointer"
        >
          <Plus className="w-5 h-5" /> Create Announcement
        </button>
      </div>

      {feedback && (
        <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-sm font-medium ${
          feedback.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-amber-50 border-amber-200 text-amber-800'
        }`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="p-1 opacity-60 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {announcements.length === 0 ? (
          <div className="bg-white p-20 rounded-[2.5rem] border border-zinc-100 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-zinc-50 rounded-full flex items-center justify-center text-zinc-300 mb-6">
              <Bell className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-zinc-900">No announcements yet</h3>
            <p className="text-zinc-500 mt-1 max-w-sm">Use announcements to inform customers about sales, holiday hours, or new arrivals.</p>
          </div>
        ) : announcements.map(ann => (
          <div key={ann.id} className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm flex flex-col md:flex-row items-center gap-6 group">
            <div className={`p-4 rounded-2xl flex-shrink-0 ${ann.type === 'popup' ? 'bg-indigo-50 text-indigo-500' : ann.type === 'banner' ? 'bg-orange-50 text-orange-500' : 'bg-zinc-50 text-zinc-500'}`}>
              {ann.type === 'popup' ? <Layout className="w-6 h-6" /> : ann.type === 'banner' ? <Monitor className="w-6 h-6" /> : <Bell className="w-6 h-6" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="font-bold text-zinc-900">{ann.title}</h3>
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${ann.active ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-500'}`}>
                  {ann.active ? 'Active' : 'Paused'}
                </span>
              </div>
              <p className="text-sm text-zinc-500 line-clamp-1">{ann.message}</p>
              <div className="flex items-center gap-4 mt-2 text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                <span className="flex items-center gap-1">
                  {ann.mobileOnly ? <Smartphone className="w-3 h-3" /> : ann.desktopOnly ? <Monitor className="w-3 h-3" /> : <><Smartphone className="w-3 h-3" /><Monitor className="w-3 h-3" /></>}
                  {ann.type}
                </span>
                {ann.startDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {new Date(ann.startDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleStatus(ann)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${ann.active ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'}`}
              >
                {ann.active ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {ann.active ? 'Running' : 'Paused'}
              </button>
              <button
                type="button"
                onClick={() => { setEditingAnn(ann); setFormData(ann); setIsEditing(true); }}
                className="p-3 text-zinc-400 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all cursor-pointer"
              >
                <Edit className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(ann)}
                className="p-3 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
              >
                <Trash className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isEditing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 max-h-[90vh] flex flex-col">
            <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-white">
              <div>
                <h2 className="text-2xl font-black text-zinc-900">{editingAnn ? 'Edit Announcement' : 'New Announcement'}</h2>
                <p className="text-sm text-zinc-500">Configure how and where your notice appears.</p>
              </div>
              <button type="button" onClick={() => setIsEditing(false)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors cursor-pointer"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Type</label>
                  <select
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full px-4 py-3 rounded-2xl border border-zinc-200 outline-none bg-white font-medium mt-1"
                  >
                    <option value="banner">Top Banner</option>
                    <option value="popup">Center Popup</option>
                    <option value="notice">Floating Notice</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title || ''}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-zinc-200 outline-none focus:ring-2 focus:ring-orange-500 mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Message Content</label>
                <textarea
                  required
                  rows={3}
                  value={formData.message || ''}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-zinc-200 outline-none focus:ring-2 focus:ring-orange-500 mt-1 resize-none"
                  placeholder="e.g. Get 20% off all sneakers this weekend! Use code SHOE20"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Redirect Link (Optional)</label>
                <div className="relative mt-1">
                  <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={formData.link || ''}
                    onChange={e => setFormData({ ...formData, link: e.target.value })}
                    className="w-full pl-12 pr-4 py-3 rounded-2xl border border-zinc-200 outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="/shop"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, mobileOnly: !formData.mobileOnly, desktopOnly: false })}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border font-bold transition-all cursor-pointer ${formData.mobileOnly ? 'bg-orange-50 border-orange-200 text-orange-600' : 'bg-white border-zinc-200 text-zinc-500'}`}
                >
                  <Smartphone className="w-5 h-5" /> Mobile Only
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, desktopOnly: !formData.desktopOnly, mobileOnly: false })}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border font-bold transition-all cursor-pointer ${formData.desktopOnly ? 'bg-orange-50 border-orange-200 text-orange-600' : 'bg-white border-zinc-200 text-zinc-500'}`}
                >
                  <Monitor className="w-5 h-5" /> Desktop Only
                </button>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="ann-active-toggle"
                  checked={formData.active ?? true}
                  onChange={e => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 text-orange-500 rounded border-zinc-300 focus:ring-orange-500 cursor-pointer"
                />
                <label htmlFor="ann-active-toggle" className="text-sm font-semibold text-zinc-800 cursor-pointer">
                  Active on Storefront
                </label>
              </div>

              <div className="pt-4 border-t border-zinc-100 flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-8 py-3 rounded-2xl font-bold text-zinc-600 hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-10 py-3 bg-zinc-900 text-white rounded-2xl font-black hover:bg-zinc-800 transition-all shadow-lg active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-5 h-5" />
                  {editingAnn ? 'Update' : 'Launch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
