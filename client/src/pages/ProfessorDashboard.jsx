import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getAssessmentsByProfessor,
  getQuestionBanksByProfessor,
  addQuestion,
  createQuestionBank,
} from '../services/api';

// ─── Add Question Modal ───────────────────────────────────────────────────────
const AddQuestionModal = ({ banks, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    question_text: '',
    topic: '',
    difficulty: 'medium',
    allocated_marks: '1',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'option_a',
    bank_id: '',
    assessment_id: '',
  });
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.question_text.trim()) { setError('Question text is required'); return; }
    if (!form.option_a.trim() || !form.option_b.trim()) { setError('Options A and B are required'); return; }
    if (!form.bank_id && !form.assessment_id) { setError('Select a question bank or enter a survey ID'); return; }

    setSaving(true);
    try {
      await addQuestion({
        question_text:   form.question_text,
        question_type:   'mcq_single',
        topic:           form.topic || 'General',
        difficulty:      form.difficulty,
        allocated_marks: parseFloat(form.allocated_marks) || 1,
        option_a:        form.option_a,
        option_b:        form.option_b,
        option_c:        form.option_c || null,
        option_d:        form.option_d || null,
        correct_option:  form.correct_option,
        bank_id:         form.bank_id     || null,
        assessment_id:   form.assessment_id || null,
      });
      setSuccess('Question added!');
      // Reset for next question
      setForm(prev => ({ ...prev, question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', topic: '' }));
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add question');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={modal.overlay} onClick={onClose}>
      <div style={modal.box} onClick={e => e.stopPropagation()}>
        <div style={modal.header}>
          <h2 style={modal.title}>Add Question</h2>
          <button onClick={onClose} style={modal.closeBtn}>✕</button>
        </div>
        <div style={modal.body}>
          {error   && <div style={modal.errorBanner}>⚠️ {error}</div>}
          {success && <div style={modal.successBanner}>✅ {success}</div>}
          <form onSubmit={handleSubmit} style={modal.form}>

            {/* Destination */}
            <div style={modal.row}>
              <div style={modal.formGroup}>
                <label style={modal.label}>Question Bank</label>
                <select name="bank_id" value={form.bank_id} onChange={handleChange} style={modal.select}>
                  <option value="">— Select bank —</option>
                  {banks.map(b => (
                    <option key={b.bank_id} value={b.bank_id}>{b.title}</option>
                  ))}
                </select>
              </div>
              <div style={modal.formGroup}>
                <label style={modal.label}>OR Survey ID</label>
                <input
                  type="text" name="assessment_id" value={form.assessment_id}
                  onChange={handleChange} style={modal.input}
                  placeholder="Paste survey UUID"
                />
              </div>
            </div>

            {/* Question text */}
            <div style={modal.formGroup}>
              <label style={modal.label}>Question Text</label>
              <textarea name="question_text" value={form.question_text} onChange={handleChange}
                rows={3} style={modal.textarea} placeholder="Enter your question..." />
            </div>

            {/* Topic / Difficulty / Marks */}
            <div style={modal.threeCol}>
              <div style={modal.formGroup}>
                <label style={modal.label}>Topic</label>
                <input type="text" name="topic" value={form.topic} onChange={handleChange}
                  style={modal.input} placeholder="e.g. Sorting" />
              </div>
              <div style={modal.formGroup}>
                <label style={modal.label}>Difficulty</label>
                <select name="difficulty" value={form.difficulty} onChange={handleChange} style={modal.select}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div style={modal.formGroup}>
                <label style={modal.label}>Marks</label>
                <input type="number" name="allocated_marks" value={form.allocated_marks}
                  onChange={handleChange} style={modal.input} min="0.5" step="0.5" />
              </div>
            </div>

            {/* Options */}
            <div style={modal.row}>
              <div style={modal.formGroup}>
                <label style={modal.label}>Option A *</label>
                <input type="text" name="option_a" value={form.option_a} onChange={handleChange} style={modal.input} />
              </div>
              <div style={modal.formGroup}>
                <label style={modal.label}>Option B *</label>
                <input type="text" name="option_b" value={form.option_b} onChange={handleChange} style={modal.input} />
              </div>
            </div>
            <div style={modal.row}>
              <div style={modal.formGroup}>
                <label style={modal.label}>Option C</label>
                <input type="text" name="option_c" value={form.option_c} onChange={handleChange} style={modal.input} placeholder="Optional" />
              </div>
              <div style={modal.formGroup}>
                <label style={modal.label}>Option D</label>
                <input type="text" name="option_d" value={form.option_d} onChange={handleChange} style={modal.input} placeholder="Optional" />
              </div>
            </div>

            {/* Correct answer */}
            <div style={modal.formGroup}>
              <label style={modal.label}>Correct Answer</label>
              <div style={modal.radioRow}>
                {['option_a','option_b','option_c','option_d'].map(opt => (
                  <label key={opt} style={modal.radioLabel}>
                    <input type="radio" name="correct_option" value={opt}
                      checked={form.correct_option === opt} onChange={handleChange} />
                    {opt.split('_')[1].toUpperCase()}
                  </label>
                ))}
              </div>
            </div>

            <div style={modal.footer}>
              <button type="button" onClick={onClose} style={modal.cancelBtn}>Done</button>
              <button type="submit" disabled={saving}
                style={saving ? { ...modal.saveBtn, opacity: 0.6 } : modal.saveBtn}>
                {saving ? 'Adding...' : '+ Add Question'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};


// ─── Add Question Bank Modal ──────────────────────────────────────────────────
const AddBankModal = ({ onClose, onSuccess, professorId }) => {
  const [form, setForm] = useState({ title: '', subject_name: '', department: '', academic_year: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.subject_name || !form.department || !form.academic_year) {
      setError('Title, subject, department and academic year are required');
      return;
    }
    setSaving(true);
    try {
      await createQuestionBank({ ...form, professor_id: professorId || null });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create question bank');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={modal.overlay} onClick={onClose}>
      <div style={{ ...modal.box, maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
        <div style={modal.header}>
          <h2 style={modal.title}>New Question Bank</h2>
          <button onClick={onClose} style={modal.closeBtn}>✕</button>
        </div>
        <div style={modal.body}>
          {error && <div style={modal.errorBanner}>⚠️ {error}</div>}
          <form onSubmit={handleSubmit} style={modal.form}>
            {[
              { name: 'title',         label: 'Bank Title *',    placeholder: 'e.g. DS Question Pool' },
              { name: 'subject_name',  label: 'Subject *',       placeholder: 'e.g. Data Structures' },
              { name: 'department',    label: 'Department *',    placeholder: 'e.g. Computer Science' },
              { name: 'academic_year', label: 'Academic Year *', placeholder: 'e.g. 2024-2025' },
            ].map(({ name, label, placeholder }) => (
              <div key={name} style={modal.formGroup}>
                <label style={modal.label}>{label}</label>
                <input type="text" name={name} value={form[name]}
                  onChange={handleChange} style={modal.input} placeholder={placeholder} />
              </div>
            ))}
            <div style={modal.formGroup}>
              <label style={modal.label}>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={2} style={modal.textarea} placeholder="Optional description" />
            </div>
            <div style={modal.footer}>
              <button type="button" onClick={onClose} style={modal.cancelBtn}>Cancel</button>
              <button type="submit" disabled={saving}
                style={saving ? { ...modal.saveBtn, opacity: 0.6 } : modal.saveBtn}>
                {saving ? 'Creating...' : 'Create Bank'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};



// ─── Main Component ───────────────────────────────────────────────────────────
const ProfessorDashboard = () => {
  const navigate = useNavigate();

  const [surveys, setSurveys]             = useState([]);
  const [banks, setBanks]                 = useState([]);
  const [loading, setLoading]             = useState(true);
  const [professorInfo, setProfessorInfo] = useState(null);
  const [activeTab, setActiveTab]         = useState('surveys');
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [showAddBank, setShowAddBank]         = useState(false);

  const load = useCallback(async (pid) => {
    setLoading(true);
    try {
      const [assRes, banksRes] = await Promise.all([
        getAssessmentsByProfessor(pid),
        getQuestionBanksByProfessor(pid),
      ]);
      const surveyData = assRes.data?.assessments || assRes.data?.results || [];
      const bankData = banksRes.data?.banks || [];
      setSurveys(Array.isArray(surveyData) ? surveyData : []);
      setBanks(Array.isArray(bankData) ? bankData : []);
    } catch (err) {
      console.error('Dashboard load error:', err);
      setSurveys([]);
      setBanks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const authData = sessionStorage.getItem('professorAuth');
    if (!authData) { navigate('/professor/login'); return; }
    const professor = JSON.parse(authData);
    setProfessorInfo(professor);
    const pid = professor.professor_id || professor.user_id || professor.id;
    if (!pid) {
      navigate('/professor/login');
      return;
    }
    load(pid);
  }, [navigate, load]);

  const handleLogout = () => {
    sessionStorage.removeItem('professorAuth');
    navigate('/professor/login');
  };

  const formatDateTime = (d) => {
    if (!d) return 'Not set';
    return new Date(d).toLocaleString('en-IN', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const statusBadge = (status) => {
    const base = { fontSize: '0.75rem', fontWeight: '600', padding: '0.3rem 0.7rem', borderRadius: '9999px', textTransform: 'capitalize' };
    switch (status?.toLowerCase()) {
      case 'published': return { ...base, backgroundColor: '#D1FAE5', color: '#059669' };
      case 'archived':  return { ...base, backgroundColor: '#E2E8F0', color: '#64748B' };
      default:          return { ...base, backgroundColor: '#FEF3C7', color: '#D97706' };
    }
  };

  if (loading) {
    return (
      <div style={s.center}>
        <p style={{ fontSize: '1.25rem', color: '#64748B', fontWeight: '500' }}>Loading dashboard...</p>
      </div>
    );
  }

  const pid = professorInfo?.professor_id || 'dev';

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div>
          <h1 style={s.pageTitle}>Professor Dashboard</h1>
          <p style={s.welcomeText}>
            Welcome, <strong>{professorInfo?.login_id || professorInfo?.full_name || 'Professor'}</strong>
          </p>
        </div>
        <div style={s.headerActions}>
          <button onClick={() => navigate('/professor/create')} style={s.createBtn}>
            + Create Survey
          </button>
          <button onClick={() => setShowAddQuestion(true)} style={s.addQBtn}>
            + Add Question
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={s.tabBar}>
        {[
          { key: 'surveys', label: `📋 Surveys (${surveys.length})` },
          { key: 'banks',       label: `🗂️ Question Banks (${banks.length})` },
        ].map(({ key, label }) => (
          <button key={key} onClick={() => setActiveTab(key)}
            style={activeTab === key ? { ...s.tab, ...s.tabActive } : s.tab}>
            {label}
          </button>
        ))}
      </div>

      {/* ── SURVEYS TAB ── */}
      {activeTab === 'surveys' && (
        surveys.length === 0 ? (
          <div style={s.emptyState}>
            <div style={s.emptyIcon}>📋</div>
            <h3 style={s.emptyTitle}>No surveys yet</h3>
            <p style={s.emptyText}>Create your first survey to start collecting feedback</p>
            <button onClick={() => navigate('/professor/create')} style={s.emptyBtn}>
              + Create Your First Survey
            </button>
          </div>
        ) : (
          <div style={s.grid}>
            {surveys.map((a) => {
              const id = a.assessment_id || a.id;
              return (
                <div key={id} style={s.card}>
                  <div style={s.cardHeader}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={s.cardTitle}>{a.title}</h3>
                      <p style={s.cardSubject}>{a.subject_name}</p>
                    </div>
                    <span style={statusBadge(a.status)}>{a.status || 'draft'}</span>
                  </div>
                  <div style={s.cardBody}>
                    {a.description && <p style={s.cardDesc}>{a.description}</p>}
                    <div style={s.metaRow}>
                      <span style={s.metaItem}>🏢 {a.department}</span>
                      <span style={s.metaItem}>📅 {a.academic_year}</span>
                    </div>
                    <div style={s.metaRow}>
                      <span style={s.metaItem}>⏱️ {a.duration_minutes} min</span>
                      {a.total_questions != null && <span style={s.metaItem}>❓ {a.total_questions} Qs</span>}
                      {a.total_attempts  != null && <span style={s.metaItem}>🧾 {a.total_attempts} responses</span>}
                    </div>
                    <div style={s.timingBox}>
                      <span style={s.timingLabel}>STARTS</span>
                      <span style={s.timingValue}>{formatDateTime(a.start_time)}</span>
                    </div>
                    {a.is_locked ? <div style={s.lockedBadge}>🔒 Locked — students have attempted this</div> : null}
                  </div>
                  <div style={s.cardFooter}>
                    <button onClick={() => navigate(`/professor/questions/${id}`)}
                      disabled={!!a.is_locked}
                      style={a.is_locked ? { ...s.actionBtn, ...s.actionBtnDisabled } : s.actionBtn}>
                      ➕ Questions
                    </button>
                    <button onClick={() => navigate(`/professor/results/${id}`)}
                      style={{ ...s.actionBtn, ...s.actionBtnOutline }}>
                      📊 Results
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* ── QUESTION BANKS TAB ── */}
      {activeTab === 'banks' && (
        banks.length === 0 ? (
          <div style={s.emptyState}>
            <div style={s.emptyIcon}>🗂️</div>
            <h3 style={s.emptyTitle}>No question banks yet</h3>
            <p style={s.emptyText}>Question banks let you organise reusable questions by subject.</p>
            <button onClick={() => setShowAddBank(true)} style={s.emptyBtn}>
              + Create Question Bank
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
              <button onClick={() => setShowAddBank(true)} style={s.createBtn}>
                + New Question Bank
              </button>
            </div>
            <div style={s.grid}>
              {banks.map((b) => (
                <div key={b.bank_id} style={s.card}>
                  <div style={s.cardHeader}>
                    <div>
                      <h3 style={s.cardTitle}>{b.title}</h3>
                      <p style={s.cardSubject}>{b.subject_name}</p>
                    </div>
                    <span style={s.qCountBadge}>{b.total_questions} Qs</span>
                  </div>
                  <div style={s.cardBody}>
                    {b.description && <p style={s.cardDesc}>{b.description}</p>}
                    <div style={s.metaRow}>
                      <span style={s.metaItem}>🏢 {b.department}</span>
                      <span style={s.metaItem}>📅 {b.academic_year}</span>
                    </div>
                    {b.professor_name && (
                      <p style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '0.5rem' }}>By {b.professor_name}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )
      )}

      {/* Modals */}
      {showAddQuestion && (
        <AddQuestionModal
          banks={banks}
          onClose={() => setShowAddQuestion(false)}
          onSuccess={() => load(pid)}
        />
      )}
      {showAddBank && (
        <AddBankModal
          onClose={() => setShowAddBank(false)}
          onSuccess={() => load(pid)}
          professorId={professorInfo?.professor_id || professorInfo?.user_id || professorInfo?.id}
        />
      )}
    </div>
  );
};

export default ProfessorDashboard;

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
  page:    { minHeight: 'calc(100vh - 64px)', backgroundColor: '#F8FAFC', padding: '2rem', maxWidth: '1280px', margin: '0 auto' },
  center:  { minHeight: 'calc(100vh - 64px)', backgroundColor: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  header:  { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' },
  pageTitle: { fontSize: '2rem', fontWeight: '700', color: '#0F172A', margin: '0 0 0.25rem 0' },
  welcomeText: { fontSize: '1rem', color: '#64748B', margin: 0 },
  headerActions: { display: 'flex', gap: '0.75rem' },
  createBtn: { backgroundColor: '#2563EB', color: '#FFF', padding: '0.75rem 1.5rem', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.95rem', fontWeight: '600' },
  addQBtn:   { backgroundColor: '#059669', color: '#FFF', padding: '0.75rem 1.5rem', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.95rem', fontWeight: '600' },
  tabBar:  { display: 'flex', gap: '0.5rem', marginBottom: '1.75rem', borderBottom: '2px solid #E2E8F0' },
  tab:     { padding: '0.75rem 1.5rem', border: 'none', borderBottom: '3px solid transparent', cursor: 'pointer', fontSize: '0.95rem', fontWeight: '600', color: '#64748B', backgroundColor: 'transparent', marginBottom: '-2px' },
  tabActive: { color: '#2563EB', borderBottomColor: '#2563EB' },
  emptyState: { backgroundColor: '#FFF', borderRadius: '12px', border: '2px dashed #E2E8F0', padding: '4rem 2rem', textAlign: 'center' },
  emptyIcon:  { fontSize: '4rem', marginBottom: '1rem' },
  emptyTitle: { fontSize: '1.5rem', fontWeight: '700', color: '#0F172A', margin: '0 0 0.5rem 0' },
  emptyText:  { fontSize: '1rem', color: '#64748B', marginBottom: '2rem' },
  emptyBtn:   { backgroundColor: '#2563EB', color: '#FFF', padding: '0.875rem 1.75rem', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '1rem', fontWeight: '600' },
  grid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' },
  card:    { backgroundColor: '#FFF', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 2px 4px rgba(0,0,0,0.04)', overflow: 'hidden', display: 'flex', flexDirection: 'column' },
  cardHeader: { padding: '1.25rem 1.25rem 0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' },
  cardTitle:  { fontSize: '1.1rem', fontWeight: '700', color: '#0F172A', margin: '0 0 0.2rem 0', lineHeight: '1.4' },
  cardSubject: { fontSize: '0.85rem', color: '#2563EB', fontWeight: '600', margin: 0 },
  cardBody:   { padding: '0 1.25rem 1rem', flex: 1 },
  cardDesc:   { fontSize: '0.875rem', color: '#64748B', margin: '0 0 0.75rem 0', lineHeight: '1.5' },
  metaRow:    { display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.5rem' },
  metaItem:   { fontSize: '0.8rem', color: '#475569' },
  timingBox:  { backgroundColor: '#F8FAFC', padding: '0.6rem 0.75rem', borderRadius: '6px', marginTop: '0.75rem' },
  timingLabel: { fontSize: '0.7rem', color: '#94A3B8', fontWeight: '700', letterSpacing: '0.5px', display: 'block', marginBottom: '0.2rem' },
  timingValue: { fontSize: '0.875rem', color: '#0F172A', fontWeight: '600' },
  lockedBadge: { marginTop: '0.75rem', fontSize: '0.8rem', color: '#B91C1C', backgroundColor: '#FEE2E2', padding: '0.4rem 0.75rem', borderRadius: '6px', fontWeight: '500' },
  cardFooter: { padding: '0.875rem 1.25rem', backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', gap: '0.75rem' },
  actionBtn:  { flex: 1, backgroundColor: '#2563EB', color: '#FFF', padding: '0.6rem', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: '600' },
  actionBtnOutline:  { backgroundColor: '#FFF', color: '#2563EB', border: '1px solid #2563EB' },
  actionBtnDisabled: { backgroundColor: '#E2E8F0', color: '#94A3B8', cursor: 'not-allowed' },
  qCountBadge: { fontSize: '0.8rem', fontWeight: '700', padding: '0.3rem 0.7rem', borderRadius: '9999px', backgroundColor: '#EFF6FF', color: '#2563EB', whiteSpace: 'nowrap' },
};

const modal = {
  overlay:  { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' },
  box:      { backgroundColor: '#FFF', borderRadius: '12px', width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' },
  header:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid #E2E8F0', position: 'sticky', top: 0, backgroundColor: '#FFF', zIndex: 1 },
  title:    { fontSize: '1.25rem', fontWeight: '700', color: '#0F172A', margin: 0 },
  closeBtn: { background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#64748B' },
  body:     { padding: '1.5rem' },
  form:     { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  row:      { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  threeCol: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' },
  formGroup:{ display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  label:    { fontSize: '0.875rem', fontWeight: '600', color: '#334155' },
  input:    { padding: '0.65rem 0.875rem', fontSize: '0.95rem', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', fontFamily: 'inherit' },
  textarea: { padding: '0.65rem 0.875rem', fontSize: '0.95rem', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', fontFamily: 'inherit', resize: 'vertical' },
  select:   { padding: '0.65rem 0.875rem', fontSize: '0.95rem', border: '1px solid #E2E8F0', borderRadius: '8px', outline: 'none', fontFamily: 'inherit', backgroundColor: '#FFF' },
  radioRow: { display: 'flex', gap: '1.5rem', flexWrap: 'wrap' },
  radioLabel: { display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem', fontWeight: '500', color: '#334155', cursor: 'pointer' },
  footer:   { display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' },
  cancelBtn:{ backgroundColor: '#F1F5F9', color: '#475569', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' },
  saveBtn:  { backgroundColor: '#2563EB', color: '#FFF', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' },
  errorBanner:  { backgroundColor: '#FEE2E2', border: '1px solid #FECACA', color: '#991B1B', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.875rem', marginBottom: '0.5rem' },
  successBanner:{ backgroundColor: '#D1FAE5', border: '1px solid #A7F3D0', color: '#065F46', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.875rem', marginBottom: '0.5rem' },
};
