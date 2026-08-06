import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Attach JWT to every request if one is stored in sessionStorage
API.interceptors.request.use((config) => {
  const auth = sessionStorage.getItem('professorAuth') || sessionStorage.getItem('adminAuth');
  if (auth) {
    try {
      const { token } = JSON.parse(auth);
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    } catch {
      // Malformed storage entry — ignore
    }
  }
  return config;
});

// ─── Auth ──────────────────────────────────────────────────────────────────────
// POST /auth/login  →  { role, token, user_id, login_id, full_name }
export const loginUser = (credentials) => API.post('/auth/login', credentials);

// ─── Student ───────────────────────────────────────────────────────────────────
export const fetchExamQuestions  = (assessmentId) => API.get(`/student/exam/${assessmentId}`);
export const submitStudentResponse = (responseData)  => API.post('/student/submit', responseData);

// ─── Professor ─────────────────────────────────────────────────────────────────
export const createAssessment            = (data)         => API.post('/assessment/create', data);
export const addQuestion                 = (data)         => API.post('/question/add', data);
export const getAssessmentResults        = (assessmentId) => API.get(`/assessment/${assessmentId}/results`);
export const getAssessmentsByProfessor   = (professorId)  => API.get(`/professor/${professorId}/assessments`);
export const getQuestionBanksByProfessor = (professorId)  => API.get(`/professor/${professorId}/banks`);
export const createQuestionBank          = (data)         => API.post('/question-bank/create', data);

// ─── Admin ─────────────────────────────────────────────────────────────────────
export const getSystemStats         = ()              => API.get('/admin/stats');
export const getAllProfessors        = ()              => API.get('/admin/professors');
export const registerProfessor      = (data)          => API.post('/admin/professors', data);
export const toggleProfessorStatus  = (userId, isActive) =>
  API.patch(`/admin/professors/${userId}/status`, { is_active: isActive });
export const getAllAssessmentsAdmin  = ()              => API.get('/admin/assessments');

export default API;
