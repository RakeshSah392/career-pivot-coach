import axios from 'axios';
import { auth } from '../config/firebase.js';

const rawBaseURL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api';
const baseURL = rawBaseURL.endsWith('/') && rawBaseURL !== '/' ? rawBaseURL.slice(0, -1) : rawBaseURL;

const api = axios.create({
  baseURL,
  timeout: 30000,
  withCredentials: true, // Send & receive HttpOnly Access + Refresh JWT cookies
});

let refreshPromise = null;

// Request interceptor to attach verified Firebase ID token
api.interceptors.request.use(
  async (config) => {
    try {
      const currentUser = auth?.currentUser;
      if (currentUser) {
        const token = await currentUser.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.warn('[API Client] Could not retrieve Firebase ID token:', err.message);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: normalize errors & silently rotate HttpOnly cookies on 401
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !String(originalRequest.url || '').includes('/auth/')
    ) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api.post('/auth/refresh', {}).finally(() => {
            refreshPromise = null;
          });
        }
        await refreshPromise;
        return api(originalRequest);
      } catch {
        // Fall through to normalized 401 error if refresh cookie is missing/expired
      }
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred. Please verify the backend is running.';
    const normalizedError = new Error(message);
    normalizedError.status = error.response?.status || 500;
    normalizedError.code = error.response?.data?.code || error.code;
    normalizedError.data = error.response?.data;
    return Promise.reject(normalizedError);
  }
);

export const authApi = {
  createSession: () => api.post('/auth/session', {}),
  refresh: () => api.post('/auth/refresh', {}),
  logout: () => api.post('/auth/logout', {}),
  getMe: () => api.get('/auth/me'),
};

// ─── API Endpoints ────────────────────────────────────────────────────────────

export const candidateApi = {
  createProfile: (data) => api.post('/candidates', data),
  getMe: () => api.get('/candidates/profile/me'),
  getProfile: (email) => (email ? api.get(`/candidates/${encodeURIComponent(email)}`) : api.get('/candidates/profile/me')),
  updateProfile: (email, data) => (email ? api.patch(`/candidates/${encodeURIComponent(email)}`, data) : api.patch('/candidates/profile/me', data)),
  uploadResume: (email, file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post(`/candidates/${encodeURIComponent(email)}/resume`, formData);
  },
  getResumeMeta: (email) => api.get(`/candidates/${encodeURIComponent(email)}/resume`),
  deleteResume: (email) => api.delete(`/candidates/${encodeURIComponent(email)}/resume`),
};

export const analysisApi = {
  runAnalysis: (email, data) =>
    api.post(`/analysis/${encodeURIComponent(email)}/run`, data),
  getAnalyses: (email, includeArchived = false) =>
    api.get(`/analysis/${encodeURIComponent(email)}${includeArchived ? '?includeArchived=true' : ''}`),
  getAnalysisById: (email, analysisId) =>
    api.get(`/analysis/${encodeURIComponent(email)}/${analysisId}`),
  archiveAnalysis: (email, analysisId) =>
    api.patch(`/analysis/${encodeURIComponent(email)}/${analysisId}/archive`, {}),
  deleteAnalysis: (email, analysisId) =>
    api.delete(`/analysis/${encodeURIComponent(email)}/${analysisId}`),
};

export const roadmapApi = {
  generateRoadmap: (email, data = {}) =>
    api.post(`/roadmaps/${encodeURIComponent(email)}/generate`, data),
  getRoadmaps: (email, includeArchived = false) =>
    api.get(`/roadmaps/${encodeURIComponent(email)}${includeArchived ? '?includeArchived=true' : ''}`),
  getRoadmapById: (email, roadmapId) =>
    api.get(`/roadmaps/${encodeURIComponent(email)}/${roadmapId}`),
  updateMilestone: (email, roadmapId, milestoneId, data) =>
    api.patch(
      `/roadmaps/${encodeURIComponent(email)}/${roadmapId}/milestones/${milestoneId}`,
      data
    ),
  submitProjectProof: (email, roadmapId, projectId, data) =>
    api.patch(
      `/roadmaps/${encodeURIComponent(email)}/${roadmapId}/projects/${projectId}/proof`,
      data
    ),
  archiveRoadmap: (email, roadmapId) =>
    api.patch(`/roadmaps/${encodeURIComponent(email)}/${roadmapId}/archive`, {}),
  deleteRoadmap: (email, roadmapId) =>
    api.delete(`/roadmaps/${encodeURIComponent(email)}/${roadmapId}`),
};

export const interviewApi = {
  createSession: (email, data = {}) =>
    api.post(`/interviews/${encodeURIComponent(email)}/sessions`, data),
  getSessions: (email, includeAbandoned = false) =>
    api.get(`/interviews/${encodeURIComponent(email)}/sessions${includeAbandoned ? '?includeAbandoned=true' : ''}`),
  getSessionById: (email, sessionId) =>
    api.get(`/interviews/${encodeURIComponent(email)}/sessions/${sessionId}`),
  submitAnswer: (email, sessionId, data) =>
    api.post(
      `/interviews/${encodeURIComponent(email)}/sessions/${sessionId}/answers`,
      data
    ),
  submitFollowUp: (email, sessionId, data) =>
    api.post(
      `/interviews/${encodeURIComponent(email)}/sessions/${sessionId}/followups`,
      data
    ),
  requestHint: (email, sessionId, questionId) =>
    api.post(
      `/interviews/${encodeURIComponent(email)}/sessions/${sessionId}/hint`,
      { questionId }
    ),
  rephraseQuestion: (email, sessionId, questionId) =>
    api.post(
      `/interviews/${encodeURIComponent(email)}/sessions/${sessionId}/rephrase`,
      { questionId }
    ),
  transcribeAudio: (email, audioBlob, promptHint = '') => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'interview-answer.webm');
    if (promptHint) formData.append('promptHint', promptHint);
    return api.post(`/interviews/${encodeURIComponent(email)}/transcribe`, formData);
  },
  executeCode: (email, data) =>
    api.post(`/interviews/${encodeURIComponent(email)}/execute-code`, data),
  finalizeSession: (email, sessionId) =>
    api.post(
      `/interviews/${encodeURIComponent(email)}/sessions/${sessionId}/finalize`,
      {}
    ),
  archiveSession: (email, sessionId) =>
    api.patch(`/interviews/${encodeURIComponent(email)}/sessions/${sessionId}/archive`, {}),
  deleteSession: (email, sessionId) =>
    api.delete(`/interviews/${encodeURIComponent(email)}/sessions/${sessionId}`),
  getTips: (email, params = {}) => {
    const qs = new URLSearchParams();
    if (params.role) qs.set('role', params.role);
    if (params.domain) qs.set('domain', params.domain);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return api.get(`/interviews/${encodeURIComponent(email)}/tips${suffix}`);
  },
  generateOutreach: (email, data) =>
    api.post(`/interviews/${encodeURIComponent(email)}/outreach`, data),
};

export const atsApi = {
  sectionReview: (email, data) => {
    // Supports either FormData (with freshly uploaded PDF/TXT) or plain JSON
    return api.post(`/ats/${encodeURIComponent(email)}/section-review`, data);
  },
  scoreCheck: (email, data) => {
    // Supports either FormData (any resume file) or plain JSON
    return api.post(`/ats/${encodeURIComponent(email)}/score-check`, data);
  },
  listScoreChecks: (email) =>
    api.get(`/ats/${encodeURIComponent(email)}/score-checks`),
  deleteScoreCheck: (email, checkId) =>
    api.delete(`/ats/${encodeURIComponent(email)}/score-checks/${encodeURIComponent(checkId)}`),
  auditResume: (email, data) =>
    api.post(`/ats/${encodeURIComponent(email)}/audit`, data),
  optimizeResume: (email, data) =>
    api.post(`/ats/${encodeURIComponent(email)}/optimize`, data),
  listTailored: (email) =>
    api.get(`/ats/${encodeURIComponent(email)}`),
  getById: (email, id) =>
    api.get(`/ats/${encodeURIComponent(email)}/${id}`),
  updateTailored: (email, id, tailoredText) =>
    api.patch(`/ats/${encodeURIComponent(email)}/${id}`, { tailoredText }),
  deleteTailored: (email, id) =>
    api.delete(`/ats/${encodeURIComponent(email)}/${id}`),
  downloadExport: async (email, id, format = 'pdf') => {
    const token = auth?.currentUser ? await auth.currentUser.getIdToken() : '';
    const url = `${baseURL}/ats/${encodeURIComponent(email)}/${id}/export?format=${encodeURIComponent(format)}`;
    const res = await fetch(url, {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const msg = await res.text().catch(() => '');
      throw new Error(msg || `Export failed (HTTP ${res.status})`);
    }
    const blob = await res.blob();
    const disp = res.headers.get('Content-Disposition') || '';
    const match = disp.match(/filename="([^"]+)"/);
    const filename = match ? match[1] : `tailored-resume.${format}`;
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objectUrl);
  },
};

export const practiceApi = {
  getProgress: (email) =>
    api.get(`/practice/${encodeURIComponent(email)}/progress`),
  updateProgress: (email, questionId, data) =>
    api.patch(`/practice/${encodeURIComponent(email)}/progress/${encodeURIComponent(questionId)}`, data),
  reviewCode: (email, data) =>
    api.post(`/practice/${encodeURIComponent(email)}/code-review`, data),
  getGames: (email) =>
    api.get(`/practice/${encodeURIComponent(email)}/games`),
  saveGameScore: (email, gameId, data) =>
    api.post(`/practice/${encodeURIComponent(email)}/games/${encodeURIComponent(gameId)}/score`, data),
  generateGameRound: (email, gameId, data = {}) =>
    api.post(`/practice/${encodeURIComponent(email)}/games/${encodeURIComponent(gameId)}/round`, data),
};

export const trackerApi = {
  getAnalytics: (email) =>
    api.get(`/tracker/${encodeURIComponent(email)}/analytics`),
  listApplications: (email) =>
    api.get(`/tracker/${encodeURIComponent(email)}/applications`),
  createApplication: (email, data) =>
    api.post(`/tracker/${encodeURIComponent(email)}/applications`, data),
  updateApplication: (email, id, data) =>
    api.patch(`/tracker/${encodeURIComponent(email)}/applications/${encodeURIComponent(id)}`, data),
  deleteApplication: (email, id) =>
    api.delete(`/tracker/${encodeURIComponent(email)}/applications/${encodeURIComponent(id)}`),
};

export const chatApi = {
  ask: (email, data) =>
    api.post(`/chat/${encodeURIComponent(email)}/ask`, data),
  stream: async (email, data, { onMeta, onToken, onDone, signal } = {}) => {
    const token = auth?.currentUser ? await auth.currentUser.getIdToken() : '';
    const url = `${baseURL}/chat/${encodeURIComponent(email)}/stream`;
    const res = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
      signal,
    });

    if (!res.ok || !res.body) {
      throw new Error(`Stream unavailable (HTTP ${res.status})`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let currentEvent = 'message';

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) {
            currentEvent = 'message';
            continue;
          }
          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
            continue;
          }
          if (!line.startsWith('data:')) continue;
          const raw = line.slice(5).trim();
          if (!raw) continue;
          let payload;
          try {
            payload = JSON.parse(raw);
          } catch {
            continue;
          }
          if (currentEvent === 'meta') onMeta?.(payload);
          else if (currentEvent === 'token') onToken?.(payload);
          else if (currentEvent === 'done') onDone?.(payload);
          else if (currentEvent === 'error') {
            throw new Error(payload?.message || 'Stream error');
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  },
};

export const systemApi = {
  getHealth: () => api.get('/health'),
};

// api for the razorpay intergation
export const paymentApi = {
  createOrder: (email, planId) =>
    api.post(`/payments/${encodeURIComponent(email)}/create-order`, { planId }),
  verifyPayment: (email, payload) =>
    api.post(`/payments/${encodeURIComponent(email)}/verify`, payload),
  getHistory: (email) =>
    api.get(`/payments/${encodeURIComponent(email)}/history`),
  markFailed: (email, razorpay_order_id) =>
  api.post(`/payments/${encodeURIComponent(email)}/mark-failed`, { razorpay_order_id }),
};

export default api;
