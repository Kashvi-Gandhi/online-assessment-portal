import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getSystemStats,
  getAllProfessors,
  toggleProfessorStatus,
  getAllAssessmentsAdmin,
  registerProfessor,
} from '../services/api';

// ─── Tab constants ─────────────────────────────────────────────────────────────
const TABS = { OVERVIEW: 'overview', PROFESSORS: 'professors', ASSESSMENTS: 'assessments' };

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab]       = useState(TABS.OVERVIEW);
  const [adminInfo, setAdminInfo]        = useState(null);
  const [stats, setStats]               = useState(null);
  const [professors, setProfessors]     = useState([]);
  const [assessments, setAssessments]   = useState([]);
  const [loading, setLoading]           = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // userId being toggled
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchProfessor, setSearchProfessor] = useState('');
  const [searchAssessment, setSearchAssessment] = useState('');

  // ─── Auth check ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const authData = sessionStorage.getItem('adminAuth');
    if (!authData) { navigate('/professor/login'); return; }
    setAdminInfo(JSON.parse(authData));
  }, [navigate]);

  // ─── Data loading ─────────────────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, profsRes, assmRes] = await Promise.all([
        getSystemStats(),
        getAllProfessors(),
        getAllAssessmentsAdmin(),
      ]);
      setStats(statsRes.data.stats);
      setProfessors(profsRes.data.professors || []);
      setAssessments(assmRes.data.assessments || []);
    } catch (err) {
      console.error('Admin dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth');
    navigate('/professor/login');
  };

  // ─── Ban / Unban ──────────────────────────────────────────────────────────────
  const handleToggleStatus = async (userId, currentlyActive) => {
    const action = currentlyActive ? 'deactivate' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${action} this professor?`)) return;

    setActionLoading(userId);
    try {
      await toggleProfessorStatus(userId, currentlyActive ? 0 : 1);
      // Optimistic update — flip is_active locally without full reload
      setProfessors((prev) =>
        prev.map((p) => p.user_id === userId ? { ...p, is_active: !currentlyActive } : p)
      );
    } catch (err) {
      alert('Action failed. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
  const formatDateTime = (d) => d ? new Date(d).toLocaleString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

  const filteredProfessors = professors.filter((p) =>
    `${p.full_name} ${p.login_id} ${p.email}`.toLowerCase().includes(searchProfessor.toLowerCase())
  );
  const filteredAssessments = assessments.filter((a) =>
    `${a.title} ${a.professor_name} ${a.subject_name}`.toLowerCase().includes(searchAssessment.toLowerCase())
  );

  if (loading) {
    return (
      <div style={styles.center}>
        <p style={styles.loadingText}>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* ── Top Header ── */}
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.pageTitle}>Admin Dashboard</h1>
          <p style={styles.welcomeText}>Welcome, <strong>{adminInfo?.full_name || adminInfo?.login_id}</strong></p>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>

      {/* ── Tab Navigation ── */}
      <div style={styles.tabBar}>
        {[
          { key: TABS.OVERVIEW,     label: '📊 Overview' },
          { key: TABS.PROFESSORS,   label: '👩‍🏫 Professors' },
          { key: TABS.ASSESSMENTS,  label: '📋 Assessments' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            style={activeTab === key ? { ...styles.tab, ...styles.tabActive } : styles.tab}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ════════════════════ OVERVIEW TAB ════════════════════ */}
      {activeTab === TABS.OVERVIEW && (
        <div>
          <div style={styles.statsGrid}>
            {[
              { icon: '👩‍🏫', label: 'Total Professors',     value: stats?.total_professors       ?? '—' },
              { icon: '✅',   label: 'Active Professors',    value: stats?.active_professors       ?? '—' },
              { icon: '🚫',  label: 'Banned Professors',    value: stats ? (stats.total_professors - stats.active_professors) : '—' },
              { icon: '📚',  label: 'Total Assessments',    value: stats?.total_assessments       ?? '—' },
              { icon: '🌐',  label: 'Published',            value: stats?.published_assessments   ?? '—' },
              { icon: '🎓',  label: 'Student Attempts',     value: stats?.total_student_attempts  ?? '—' },
              { icon: '❓',  label: 'Total Questions',      value: stats?.total_questions         ?? '—' },
            ].map(({ icon, label, value }) => (
              <div key={label} style={styles.statCard}>
                <span style={styles.statIcon}>{icon}</span>
                <p style={styles.statLabel}>{label}</p>
                <p style={styles.statValue}>{value}</p>
              </div>
            ))}
          </div>

          {/* Quick summaries */}
          <div style={styles.twoColGrid}>
            {/* Recent professors */}
            <div style={styles.panel}>
              <h3 style={styles.panelTitle}>Recently Added Professors</h3>
              {professors.slice(0, 5).map((p) => (
                <div key={p.user_id} style={styles.panelRow}>
                  <div>
                    <p style={styles.panelRowMain}>{p.full_name || p.login_id}</p>
                    <p style={styles.panelRowSub}>{p.login_id} · {formatDate(p.created_at)}</p>
                  </div>
                  <span style={p.is_active ? styles.activePill : styles.bannedPill}>
                    {p.is_active ? 'Active' : 'Banned'}
                  </span>
                </div>
              ))}
              {professors.length === 0 && <p style={styles.emptyHint}>No professors yet</p>}
            </div>

            {/* Recent assessments */}
            <div style={styles.panel}>
              <h3 style={styles.panelTitle}>Recently Created Assessments</h3>
              {assessments.slice(0, 5).map((a) => (
                <div key={a.assessment_id} style={styles.panelRow}>
                  <div>
                    <p style={styles.panelRowMain}>{a.title}</p>
                    <p style={styles.panelRowSub}>{a.professor_name} · {a.total_attempts} attempts</p>
                  </div>
                  <span style={getStatusPill(a.status)}>{a.status || 'draft'}</span>
                </div>
              ))}
              {assessments.length === 0 && <p style={styles.emptyHint}>No assessments yet</p>}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════ PROFESSORS TAB ════════════════════ */}
      {activeTab === TABS.PROFESSORS && (
        <div>
          <div style={styles.tableToolbar}>
            <input
              type="text"
              placeholder="Search professors..."
              value={searchProfessor}
              onChange={(e) => setSearchProfessor(e.target.value)}
              style={styles.searchInput}
            />
            <button onClick={() => setShowAddModal(true)} style={styles.addBtn}>
              + Add Professor
            </button>
          </div>

          <div style={styles.tableCard}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tHead}>
                  <th style={styles.th}>Name / Login ID</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Assessments</th>
                  <th style={styles.th}>Attempts</th>
                  <th style={styles.th}>Joined</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProfessors.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={styles.emptyCell}>No professors found</td>
                  </tr>
                ) : (
                  filteredProfessors.map((p) => (
                    <tr key={p.user_id} style={styles.tRow}>
                      <td style={styles.td}>
                        <p style={styles.tdMain}>{p.full_name || '—'}</p>
                        <p style={styles.tdSub}>{p.login_id}</p>
                      </td>
                      <td style={styles.td}>{p.email || '—'}</td>
                      <td style={styles.td}>{p.total_assessments}</td>
                      <td style={styles.td}>{p.total_student_attempts}</td>
                      <td style={styles.td}>{formatDate(p.created_at)}</td>
                      <td style={styles.td}>
                        <span style={p.is_active ? styles.activePill : styles.bannedPill}>
                          {p.is_active ? 'Active' : 'Banned'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <button
                          onClick={() => handleToggleStatus(p.user_id, p.is_active)}
                          disabled={actionLoading === p.user_id}
                          style={p.is_active ? styles.banBtn : styles.unbanBtn}
                        >
                          {actionLoading === p.user_id
                            ? '...'
                            : p.is_active ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════ ASSESSMENTS TAB ════════════════════ */}
      {activeTab === TABS.ASSESSMENTS && (
        <div>
          <div style={styles.tableToolbar}>
            <input
              type="text"
              placeholder="Search by title, professor, or subject..."
              value={searchAssessment}
              onChange={(e) => setSearchAssessment(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <div style={styles.tableCard}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tHead}>
                  <th style={styles.th}>Title</th>
                  <th style={styles.th}>Professor</th>
                  <th style={styles.th}>Subject / Dept</th>
                  <th style={styles.th}>Questions</th>
                  <th style={styles.th}>Attempts</th>
                  <th style={styles.th}>Start Time</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Locked</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssessments.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={styles.emptyCell}>No assessments found</td>
                  </tr>
                ) : (
                  filteredAssessments.map((a) => (
                    <tr key={a.assessment_id} style={styles.tRow}>
                      <td style={styles.td}>
                        <p style={styles.tdMain}>{a.title}</p>
                        <p style={styles.tdSub}>{a.academic_year}</p>
                      </td>
                      <td style={styles.td}>
                        <p style={styles.tdMain}>{a.professor_name}</p>
                        <p style={a.professor_is_active ? styles.tdSub : { ...styles.tdSub, color: '#E11D48' }}>
                          {a.professor_is_active ? a.professor_login : `${a.professor_login} (banned)`}
                        </p>
                      </td>
                      <td style={styles.td}>
                        <p style={styles.tdMain}>{a.subject_name}</p>
                        <p style={styles.tdSub}>{a.department}</p>
                      </td>
                      <td style={styles.td}>{a.total_questions}</td>
                      <td style={styles.td}>{a.total_attempts}</td>
                      <td style={styles.td}>{formatDateTime(a.start_time)}</td>
                      <td style={styles.td}>
                        <span style={getStatusPill(a.status)}>{a.status || 'draft'}</span>
                      </td>
                      <td style={styles.td}>
                        {a.is_locked
                          ? <span style={styles.lockedPill}>🔒 Locked</span>
                          : <span style={styles.unlockedPill}>🔓 Open</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════ ADD PROFESSOR MODAL ════════════════════ */}
      {showAddModal && (
        <AddProfessorModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => { setShowAddModal(false); loadAll(); }}
        />
      )}
    </div>
  );
};

// ─── Add Professor Modal ───────────────────────────────────────────────────────
const AddProfessorModal = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState({ login_id: '', password: '', full_name: '', email: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.login_id || !form.password) { setError('Login ID and password are required'); return; }

    setSaving(true);
    try {
      await registerProfessor(form);
      onSuccess();
    } catch (err) {
      const msg = err.response?.data?.message;
      setError(msg || 'Failed to create professor. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={modal.overlay} onClick={onClose}>
      <div style={modal.box} onClick={(e) => e.stopPropagation()}>
        <div style={modal.header}>
          <h2 style={modal.title}>Add New Professor</h2>
          <button onClick={onClose} style={modal.closeBtn}>✕</button>
        </div>

        {error && <div style={modal.errorBanner}>⚠️ {error}</div>}

        <form onSubmit={handleSubmit} style={modal.form}>
          {[
            { name: 'login_id',  label: 'Login ID *',        placeholder: 'e.g. prof.sharma', type: 'text' },
            { name: 'password',  label: 'Password *',        placeholder: 'Minimum 8 characters', type: 'password' },
            { name: 'full_name', label: 'Full Name',         placeholder: 'Dr. Priya Sharma',   type: 'text' },
            { name: 'email',     label: 'Email',             placeholder: 'prof@college.edu',   type: 'email' },
          ].map(({ name, label, placeholder, type }) => (
            <div key={name} style={modal.formGroup}>
              <label style={modal.label}>{label}</label>
              <input
                type={type}
                name={name}
                value={form[name]}
                onChange={handleChange}
                placeholder={placeholder}
                style={modal.input}
              />
            </div>
          ))}

          <div style={modal.footer}>
            <button type="button" onClick={onClose} style={modal.cancelBtn}>Cancel</button>
            <button type="submit" disabled={saving} style={saving ? { ...modal.saveBtn, opacity: 0.6 } : modal.saveBtn}>
              {saving ? 'Creating...' : 'Create Professor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Dynamic style helpers ────────────────────────────────────────────────────
const getStatusPill = (status) => {
  const base = { fontSize: '0.75rem', fontWeight: '600', padding: '0.3rem 0.65rem', borderRadius: '9999px', textTransform: 'capitalize' };
  switch (status?.toLowerCase()) {
    case 'published': return { ...base, backgroundColor: '#D1FAE5', color: '#059669' };
    case 'archived':  return { ...base, backgroundColor: '#E2E8F0', color: '#64748B' };
    default:          return { ...base, backgroundColor: '#FEF3C7', color: '#D97706' };
  }
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  page: { minHeight: 'calc(100vh - 64px)', backgroundColor: '#F8FAFC', padding: '2rem', maxWidth: '1400px', margin: '0 auto' },
  center: { minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: '1.25rem', color: '#64748B' },

  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' },
  pageTitle: { fontSize: '2rem', fontWeight: '700', color: '#0F172A', margin: '0 0 0.25rem 0' },
  welcomeText: { fontSize: '0.95rem', color: '#64748B', margin: 0 },
  logoutBtn: { backgroundColor: '#FFF1F2', color: '#E11D48', border: '1px solid #FECDD3', padding: '0.6rem 1.25rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' },

  tabBar: { display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid #E2E8F0', paddingBottom: '0' },
  tab: { padding: '0.75rem 1.5rem', border: 'none', borderBottom: '3px solid transparent', cursor: 'pointer', fontSize: '0.95rem', fontWeight: '600', color: '#64748B', backgroundColor: 'transparent', marginBottom: '-2px' },
  tabActive: { color: '#2563EB', borderBottomColor: '#2563EB' },

  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '1.25rem', marginBottom: '2rem' },
  statCard: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1.5rem', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' },
  statIcon: { fontSize: '2rem' },
  statLabel: { fontSize: '0.8rem', color: '#64748B', margin: '0.5rem 0 0.25rem', fontWeight: '500' },
  statValue: { fontSize: '2rem', fontWeight: '800', color: '#0F172A', margin: 0 },

  twoColGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' },
  panel: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' },
  panelTitle: { fontSize: '1rem', fontWeight: '700', color: '#0F172A', margin: '0 0 1.25rem 0' },
  panelRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #F1F5F9' },
  panelRowMain: { fontSize: '0.9rem', fontWeight: '600', color: '#0F172A', margin: 0 },
  panelRowSub: { fontSize: '0.8rem', color: '#94A3B8', margin: '0.1rem 0 0' },
  emptyHint: { fontSize: '0.875rem', color: '#CBD5E1', textAlign: 'center', padding: '1rem 0' },

  tableToolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem', flexWrap: 'wrap' },
  searchInput: { flex: 1, maxWidth: '400px', padding: '0.65rem 1rem', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.95rem', outline: 'none', fontFamily: 'inherit' },
  addBtn: { backgroundColor: '#2563EB', color: '#FFFFFF', padding: '0.65rem 1.25rem', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' },

  tableCard: { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tHead: { backgroundColor: '#F8FAFC', borderBottom: '2px solid #E2E8F0' },
  th: { padding: '0.875rem 1.25rem', textAlign: 'left', fontSize: '0.8rem', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' },
  tRow: { borderBottom: '1px solid #F1F5F9' },
  td: { padding: '1rem 1.25rem', fontSize: '0.9rem', color: '#0F172A', verticalAlign: 'middle' },
  tdMain: { fontWeight: '600', margin: 0 },
  tdSub: { fontSize: '0.8rem', color: '#94A3B8', margin: '0.15rem 0 0' },
  emptyCell: { textAlign: 'center', padding: '3rem', color: '#94A3B8', fontSize: '1rem' },

  activePill:   { fontSize: '0.75rem', fontWeight: '700', padding: '0.3rem 0.65rem', borderRadius: '9999px', backgroundColor: '#D1FAE5', color: '#059669' },
  bannedPill:   { fontSize: '0.75rem', fontWeight: '700', padding: '0.3rem 0.65rem', borderRadius: '9999px', backgroundColor: '#FEE2E2', color: '#E11D48' },
  lockedPill:   { fontSize: '0.75rem', fontWeight: '600', padding: '0.3rem 0.65rem', borderRadius: '9999px', backgroundColor: '#FEE2E2', color: '#DC2626' },
  unlockedPill: { fontSize: '0.75rem', fontWeight: '600', padding: '0.3rem 0.65rem', borderRadius: '9999px', backgroundColor: '#F0FDF4', color: '#059669' },

  banBtn:   { backgroundColor: '#FEE2E2', color: '#E11D48', border: '1px solid #FECACA', padding: '0.4rem 0.875rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' },
  unbanBtn: { backgroundColor: '#D1FAE5', color: '#059669', border: '1px solid #A7F3D0', padding: '0.4rem 0.875rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' },
};

const modal = {
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' },
  box: { backgroundColor: '#FFFFFF', borderRadius: '12px', width: '100%', maxWidth: '480px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', overflow: 'hidden' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', borderBottom: '1px solid #E2E8F0' },
  title: { fontSize: '1.25rem', fontWeight: '700', color: '#0F172A', margin: 0 },
  closeBtn: { background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#64748B', padding: '0.25rem' },
  errorBanner: { margin: '0 1.5rem', marginTop: '1rem', backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.875rem' },
  form: { padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  label: { fontSize: '0.875rem', fontWeight: '600', color: '#334155' },
  input: { padding: '0.65rem 0.875rem', fontSize: '0.95rem', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', fontFamily: 'inherit' },
  footer: { display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' },
  cancelBtn: { backgroundColor: '#F1F5F9', color: '#475569', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' },
  saveBtn: { backgroundColor: '#2563EB', color: '#FFFFFF', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' },
};

export default AdminDashboard;
