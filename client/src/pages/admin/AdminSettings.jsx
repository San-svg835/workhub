import { useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardShell from '../../components/DashboardShell';
import { adminNav } from './AdminDashboard';

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/admin/settings').then(({ data }) => setSettings(data.settings));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const { data } = await api.put('/admin/settings', settings);
    setSettings(data.settings);
    setMsg(data.message);
  };

  if (!settings) {
    return (
      <DashboardShell title="Platform Settings" navItems={adminNav}>
        <div className="py-12 text-center text-slate-500">Loading settings...</div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Platform Settings" subtitle="Configure approval policies, waitlist window, and sync schedule" navItems={adminNav}>
      <div className="wh-card max-w-2xl p-6">
        {msg && <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">{msg}</div>}
        <form onSubmit={handleSave} className="space-y-5">
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
            <div>
              <div className="text-sm font-bold text-slate-900">Require Host Verification</div>
              <div className="text-xs text-slate-500">New host accounts start as pending until approved by Admin</div>
            </div>
            <input
              type="checkbox"
              checked={settings.requireHostVerification}
              onChange={(e) => setSettings({ ...settings, requireHostVerification: e.target.checked })}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
            <div>
              <div className="text-sm font-bold text-slate-900">Require Workshop Approval</div>
              <div className="text-xs text-slate-500">New workshops require admin approval before public listing</div>
            </div>
            <input
              type="checkbox"
              checked={settings.requireWorkshopApproval}
              onChange={(e) => setSettings({ ...settings, requireWorkshopApproval: e.target.checked })}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
            <div>
              <div className="text-sm font-bold text-slate-900">Enable Automated Event Sync</div>
              <div className="text-xs text-slate-500">Run node-cron external discovery synchronization</div>
            </div>
            <input
              type="checkbox"
              checked={settings.syncEnabled}
              onChange={(e) => setSettings({ ...settings, syncEnabled: e.target.checked })}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="wh-label">Sync Cron Expression</label>
              <input
                className="wh-input"
                value={settings.syncCronExpression}
                onChange={(e) => setSettings({ ...settings, syncCronExpression: e.target.value })}
              />
            </div>
            <div>
              <label className="wh-label">Waitlist Offer Window (Minutes)</label>
              <input
                type="number"
                min={5}
                max={1440}
                className="wh-input"
                value={settings.waitlistOfferMinutes}
                onChange={(e) => setSettings({ ...settings, waitlistOfferMinutes: Number(e.target.value) })}
              />
            </div>
          </div>

          <button type="submit" className="wh-btn-primary">Save Settings</button>
        </form>
      </div>
    </DashboardShell>
  );
}
