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
export const loginUser = (credentials) => API.post('/auth/login', credentials);

// ─── Survey participant ───────────────────────────────────────────────────────
export const fetchSurveyQuestions = (assessmentId) => API.get(`/question/survey/${assessmentId}`);
export const submitParticipantResponse = (responseData) => API.post('/participant/submit', responseData);

// ─── Survey creator ───────────────────────────────────────────────────────────
export const createSurvey = (data) => API.post('/survey/create', data);
export const addQuestion = (data) => API.post('/question/add', data);
export const getSurveyAnalytics = (assessmentId) => API.get(`/analytics/survey/${assessmentId}`);
export const getAssessmentsByProfessor = (professorId) => API.get(`/professor/${professorId}/assessments`);
export const getQuestionBanksByProfessor = (professorId) => API.get(`/professor/${professorId}/banks`);
export const createQuestionBank = (data) => API.post('/question-bank/create', data);

// ─── Admin ─────────────────────────────────────────────────────────────────────
export const getSystemStats         = ()              => API.get('/admin/stats');
export const getAllProfessors        = ()              => API.get('/admin/professors');
export const registerProfessor      = (data)          => API.post('/admin/professors', data);
export const toggleProfessorStatus  = (userId, isActive) =>
  API.patch(`/admin/professors/${userId}/status`, { is_active: isActive });
export const getAllAssessmentsAdmin  = ()              => API.get('/admin/assessments');

export default API;
