import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Student Endpoints
export const fetchExamQuestions = (assessmentId) => API.get(`/student/exam/${assessmentId}`);
export const submitStudentResponse = (responseData) => API.post('/student/submit', responseData);

// Professor Endpoints
export const createAssessment = (assessmentData) => API.post('/assessment/create', assessmentData);
export const addQuestion = (questionData) => API.post('/question/add', questionData);
export const getAssessmentResults = (assessmentId) => API.get(`/assessment/${assessmentId}/results`);

export default API;