import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, LogOut, Search, Filter, Upload, Download, Eye, Edit, Trash2, 
  Copy, Check, FileText, Sparkles, RefreshCw, AlertCircle, CheckCircle, Plus
} from 'lucide-react';

export default function AdminDashboard() {
  // Auth state
  const [token, setToken] = useState(localStorage.getItem('adminToken') || '');
  const [adminUser, setAdminUser] = useState(
    JSON.parse(localStorage.getItem('adminUser') || 'null')
  );

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Dashboard state
  const [stats, setStats] = useState(null);
  const [frames, setFrames] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [templateFilter, setTemplateFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // CSV Import Modal state
  const [showImportModal, setShowImportModal] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [importSummary, setImportSummary] = useState(null);
  const [isImporting, setIsImporting] = useState(false);

  // Edit Modal State
  const [editingFrame, setEditingFrame] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', role: '', event: '', templateId: 'badge', publicEnabled: true });

  const [copiedId, setCopiedId] = useState(null);

  // Login handler
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(data.admin));
        setToken(data.token);
        setAdminUser(data.admin);
      } else {
        setLoginError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      setLoginError('Login server error.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setToken('');
    setAdminUser(null);
  };

  // Fetch Stats & Frames data
  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      // Stats
      const statsRes = await fetch('/api/admin/stats', { headers });
      const statsData = await statsRes.json();
      if (statsData.success) setStats(statsData.stats);

      // Frames list with search/filter query
      const params = new URLSearchParams({
        search,
        template: templateFilter,
        status: statusFilter,
      });

      const framesRes = await fetch(`/api/admin/frames?${params}`, { headers });
      const framesData = await framesRes.json();
      if (framesData.success) setFrames(framesData.data);
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token, search, templateFilter, statusFilter]);

  // Handle CSV Batch Import Upload & Preview
  const handleCSVUpload = async (previewOnly = true) => {
    if (!csvFile) return;
    setIsImporting(true);
    try {
      const formData = new FormData();
      formData.append('file', csvFile);

      const res = await fetch(`/api/admin/import?preview=${previewOnly}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setImportSummary(data);
        if (!previewOnly) {
          fetchData();
        }
      }
    } catch (e) {
      console.error('CSV Import Error', e);
    } finally {
      setIsImporting(false);
    }
  };

  // Handle Edit Frame Update
  const handleUpdateFrame = async (e) => {
    e.preventDefault();
    if (!editingFrame) return;
    try {
      const res = await fetch(`/api/admin/frames/${editingFrame.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (data.success) {
        setEditingFrame(null);
        fetchData();
      }
    } catch (e) {}
  };

  // Handle Delete Frame
  const handleDeleteFrame = async (id) => {
    if (!window.confirm('Are you sure you want to delete this frame record?')) return;
    try {
      const res = await fetch(`/api/admin/frames/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) fetchData();
    } catch (e) {}
  };

  // Copy Link Helper
  const copyLink = (url, id) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Render Login View if not authenticated
  if (!token) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-[#0F172A] border border-[#00F5D4]/40 rounded-3xl p-8 backdrop-blur-xl shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#FF5E7E] via-[#F4D03F] to-[#00F5D4] p-[2px] flex items-center justify-center text-3xl shadow-lg">
            <div className="w-full h-full bg-[#0B132B] rounded-[14px] flex items-center justify-center">
              🌴
            </div>
          </div>
          <div>
            <h2 className="font-fraunces text-3xl font-extrabold text-[#F8FAFC]">Admin Login</h2>
            <p className="font-manrope text-xs text-slate-400 mt-1">Access the Frame in Goa management dashboard</p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/40 text-red-200 text-xs font-semibold">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-4 py-3 rounded-xl glass-input text-sm font-semibold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl glass-input text-sm font-semibold"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF5E7E] via-[#FF9966] to-[#00F5D4] text-[#0B132B] font-manrope font-black text-sm shadow-xl hover:scale-[1.02] transition-all"
            >
              Sign In to Admin
            </button>
          </form>

          <p className="text-[11px] text-slate-500">Default Seed Credentials: username <strong>admin</strong> • password <strong>admin123</strong></p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-700/50 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F172A] border border-[#00F5D4]/40 text-xs font-bold text-[#00F5D4] shadow">
            <ShieldCheck className="w-4 h-4 text-[#00F5D4]" /> Admin Management System
          </div>
          <h1 className="font-fraunces text-3xl sm:text-4xl font-extrabold text-[#F8FAFC] mt-1">
            Frame in Goa Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] border border-[#00F5D4]/40 text-[#F8FAFC] font-manrope font-bold text-xs flex items-center gap-2 transition-all shadow"
          >
            <Upload className="w-4 h-4 text-[#FF5E7E]" /> CSV Batch Import
          </button>

          <button
            onClick={handleLogout}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#F8FAFC] font-manrope font-bold text-xs flex items-center gap-2 transition-all"
          >
            <LogOut className="w-4 h-4 text-red-400" /> Logout
          </button>
        </div>
      </div>

      {/* Dashboard Analytics Statistics Grid */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Frames', val: stats.totalFrames, color: 'text-[#FF5E7E]' },
            { label: 'Generated Today', val: stats.framesToday, color: 'text-[#FF9966]' },
            { label: 'Generated Week', val: stats.framesThisWeek, color: 'text-[#00F5D4]' },
            { label: 'Total Downloads', val: stats.totalDownloads, color: 'text-[#F4D03F]' },
            { label: 'Total Shares', val: stats.totalShares, color: 'text-[#1DA1F2]' },
            { label: 'QR Scans Tracked', val: stats.totalScans, color: 'text-purple-400' },
          ].map((s, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-[#0F172A]/80 border border-white/10 text-center shadow-lg">
              <span className="font-manrope text-xs font-semibold text-slate-400 block">{s.label}</span>
              <span className={`font-fraunces font-extrabold text-2xl sm:text-3xl mt-1 block ${s.color}`}>
                {s.val}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#0F172A]/80 p-4 rounded-2xl border border-white/10">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Unique ID, Name, Event, or Role..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs font-semibold"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={templateFilter}
            onChange={(e) => setTemplateFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl glass-input text-xs font-semibold"
          >
            <option value="ALL">All Formats</option>
            <option value="pfp">Format A: PFP Frame</option>
            <option value="badge">Format B: Builder Pass</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl glass-input text-xs font-semibold"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </select>

          <button
            onClick={fetchData}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-[#F8FAFC]"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Records Table & Empty State */}
      {frames.length === 0 ? (
        <div className="p-16 rounded-3xl bg-[#0F172A]/60 border border-white/10 text-center space-y-4 max-w-md mx-auto">
          <span className="text-5xl">🌴</span>
          <h3 className="font-fraunces text-2xl font-bold text-[#F8FAFC]">No Goa passes generated yet.</h3>
          <p className="font-manrope text-sm text-slate-400">
            Create your first pass to start building the collection.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-md shadow-2xl">
          <table className="w-full text-left font-manrope text-xs">
            <thead className="bg-[#0B132B] text-[#FF5E7E] uppercase font-bold tracking-wider border-b border-white/10">
              <tr>
                <th className="p-4">Unique ID</th>
                <th className="p-4">User Name</th>
                <th className="p-4">Role / Event</th>
                <th className="p-4">Format</th>
                <th className="p-4">Public URL</th>
                <th className="p-4 text-center">Stats</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-200">
              {frames.map((f) => (
                <tr key={f.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-mono font-bold text-[#F4D03F]">{f.uniqueId}</td>
                  <td className="p-4 font-semibold">{f.name}</td>
                  <td className="p-4">
                    <span className="block font-medium">{f.role || '—'}</span>
                    <span className="text-[11px] text-slate-400">{f.event}</span>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-bold uppercase text-[#00F5D4]">
                      {f.templateId}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                      <span className="truncate max-w-[140px]">{f.slug}</span>
                      <button
                        onClick={() => copyLink(f.publicUrl, f.id)}
                        className="p-1 rounded bg-white/10 hover:bg-white/20 text-[#00F5D4]"
                      >
                        {copiedId === f.id ? <Check className="w-3 h-3 text-[#00F5D4]" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </td>
                  <td className="p-4 text-center text-[11px]">
                    <div>📥 {f.downloadCount} • 🔗 {f.shareCount}</div>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <a
                      href={f.publicUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 inline-block rounded-lg bg-white/10 hover:bg-white/20 text-[#F8FAFC]"
                      title="View Public Page"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => {
                        setEditingFrame(f);
                        setEditForm({
                          name: f.name,
                          role: f.role || '',
                          event: f.event || '',
                          templateId: f.templateId,
                          publicEnabled: f.publicEnabled,
                        });
                      }}
                      className="p-1.5 rounded-lg bg-[#00F5D4]/20 hover:bg-[#00F5D4]/30 text-[#00F5D4]"
                      title="Edit Record"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteFrame(f.id)}
                      className="p-1.5 rounded-lg bg-red-900/60 hover:bg-red-800 text-red-200"
                      title="Delete Frame"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CSV BATCH IMPORT MODAL */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0F172A] border border-[#00F5D4]/40 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-fraunces text-2xl font-bold text-[#F8FAFC]">CSV Batch Import IDs</h3>
              <button onClick={() => { setShowImportModal(false); setImportSummary(null); }} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Upload a CSV file containing predefined Goa IDs with columns: <code>id, name, role, event</code>.
            </p>

            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files[0])}
              className="w-full text-xs text-[#F8FAFC] file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:bg-[#00F5D4] file:text-[#0B132B] file:font-bold hover:file:bg-[#38BDF8]"
            />

            {csvFile && !importSummary && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleCSVUpload(true)}
                  disabled={isImporting}
                  className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-[#F8FAFC] text-xs font-bold"
                >
                  {isImporting ? 'Validating CSV...' : '1. Validate CSV Preview'}
                </button>
              </div>
            )}

            {importSummary && (
              <div className="p-4 rounded-2xl bg-[#0B132B] border border-white/10 space-y-3 text-xs">
                <h4 className="font-bold text-[#FF5E7E]">Import Summary Verification:</h4>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded bg-emerald-950/60 text-emerald-300">
                    <span className="block font-bold text-lg">{importSummary.summary?.validCount || importSummary.summary?.importedCount || 0}</span>
                    <span>Valid</span>
                  </div>
                  <div className="p-2 rounded bg-yellow-950/60 text-yellow-300">
                    <span className="block font-bold text-lg">{importSummary.summary?.duplicateCount || 0}</span>
                    <span>Duplicates</span>
                  </div>
                  <div className="p-2 rounded bg-red-950/60 text-red-300">
                    <span className="block font-bold text-lg">{importSummary.summary?.invalidCount || 0}</span>
                    <span>Invalid</span>
                  </div>
                </div>

                {importSummary.preview && (
                  <button
                    onClick={() => handleCSVUpload(false)}
                    disabled={isImporting}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF5E7E] to-[#F4D03F] text-[#0B132B] font-extrabold text-xs mt-2"
                  >
                    Confirm &amp; Generate All Records
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* EDIT FRAME MODAL */}
      {editingFrame && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleUpdateFrame} className="w-full max-w-md bg-[#0F172A] border border-[#00F5D4]/40 rounded-3xl p-6 space-y-4">
            <h3 className="font-fraunces text-2xl font-bold text-[#F8FAFC]">Edit Frame: {editingFrame.uniqueId}</h3>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Name</label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Role</label>
              <input
                type="text"
                value={editForm.role}
                onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Event</label>
              <input
                type="text"
                value={editForm.event}
                onChange={(e) => setEditForm({ ...editForm, event: e.target.value })}
                className="w-full px-3 py-2 rounded-xl glass-input text-xs font-semibold"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingFrame(null)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#00F5D4] text-xs font-black text-[#0B132B]"
              >
                Save &amp; Regenerate
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

