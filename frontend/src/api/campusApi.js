import api from './client';

export const authApi = {
  login: (payload) => api.post('/auth/login', payload),
  register: (payload) => api.post('/auth/register', payload),
  me: () => api.get('/auth/me')
};

export const adminApi = {
  stats: () => api.get('/admin/stats'),
  analytics: () => api.get('/admin/analytics'),
  users: (params) => api.get('/admin/users', { params }),
  pendingUsers: () => api.get('/admin/users/pending'),
  updateUserStatus: (userId, status) => api.put(`/admin/users/${userId}/status`, null, { params: { status } }),
  updateUser: (userId, payload) => api.put(`/admin/users/${userId}`, payload),
  toggleUser: (userId, enabled) => api.put(`/admin/users/${userId}/enabled`, null, { params: { enabled } }),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  permissions: (role) => api.get(`/admin/permissions/${role}`),
  examMonitoring: () => api.get('/admin/exams/monitoring'),
  auditLogs: () => api.get('/admin/audit-logs'),
  exportStudentsReport: () => api.get('/admin/reports/students/export'),
  exportSubjectsReport: () => api.get('/admin/reports/subjects/export')
};

export const departmentApi = {
  getAll: () => api.get('/departments'),
  create: (payload) => api.post('/departments', payload),
  update: (id, payload) => api.put(`/departments/${id}`, payload),
  remove: (id) => api.delete(`/departments/${id}`)
};

export const studentApi = {
  getAll: () => api.get('/students'),
  getMe: () => api.get('/students/me'),
  create: (payload) => api.post('/students', payload),
  update: (id, payload) => api.put(`/students/${id}`, payload),
  remove: (id) => api.delete(`/students/${id}`)
};

export const facultyApi = {
  getAll: () => api.get('/faculty'),
  getMe: () => api.get('/faculty/me'),
  create: (payload) => api.post('/faculty', payload),
  update: (id, payload) => api.put(`/faculty/${id}`, payload),
  remove: (id) => api.delete(`/faculty/${id}`)
};

export const courseApi = {
  getAll: () => api.get('/courses'),
  getMine: () => api.get('/courses/faculty/me'),
  create: (payload) => api.post('/courses', payload),
  update: (id, payload) => api.put(`/courses/${id}`, payload),
  assignFaculty: (courseId, facultyId) => api.put(`/courses/${courseId}/assign-faculty`, null, { params: { facultyId } }),
  remove: (id) => api.delete(`/courses/${id}`)
};

export const scheduleApi = {
  getAll: () => api.get('/schedules'),
  getMine: () => api.get('/schedules/faculty/me'),
  create: (payload) => api.post('/schedules', payload),
  update: (id, payload) => api.put(`/schedules/${id}`, payload),
  remove: (id) => api.delete(`/schedules/${id}`)
};

export const attendanceApi = {
  getByCourse: (courseId) => api.get(`/attendance/course/${courseId}`),
  getByStudent: (studentId) => api.get(`/attendance/student/${studentId}`),
  getMine: () => api.get('/attendance/student/me'),
  create: (payload) => api.post('/attendance', payload)
};

export const markApi = {
  getByStudent: (studentId) => api.get(`/marks/student/${studentId}`),
  getMine: () => api.get('/marks/student/me'),
  create: (payload) => api.post('/marks', payload)
};

export const announcementApi = {
  getAll: () => api.get('/announcements'),
  getMine: () => api.get('/announcements/me'),
  create: (payload) => api.post('/announcements', payload),
  update: (id, payload) => api.put(`/announcements/${id}`, payload),
  remove: (id) => api.delete(`/announcements/${id}`)
};

export const notificationApi = {
  getAll: () => api.get('/notifications'),
  markRead: (notificationId) => api.put(`/notifications/${notificationId}/read`)
};

export const examApi = {
  getAll: () => api.get('/exams'),
  getMineFaculty: () => api.get('/exams/faculty/me'),
  getMineStudent: () => api.get('/exams/student/me'),
  getMineUpcoming: () => api.get('/exams/student/me/upcoming'),
  create: (payload) => api.post('/exams', payload),
  update: (id, payload) => api.put(`/exams/${id}`, payload),
  remove: (id) => api.delete(`/exams/${id}`)
};

export const examWorkflowApi = {
  uploadQuestionPaper: (formData) => api.post('/exam-workflow/question-papers', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  facultyQuestionPapers: () => api.get('/exam-workflow/question-papers/faculty/me'),
  studentQuestionPapers: () => api.get('/exam-workflow/question-papers/student/me'),
  downloadQuestionPaper: (id) => api.get(`/exam-workflow/question-papers/${id}/download`, { responseType: 'blob' }),
  downloadAnswerKey: (id) => api.get(`/exam-workflow/question-papers/${id}/answer-key`, { responseType: 'blob' }),
  submitAnswerSheet: (formData) => api.post('/exam-workflow/submissions', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  facultySubmissions: (examId) => api.get('/exam-workflow/submissions/faculty/me', { params: examId ? { examId } : {} }),
  studentSubmissions: () => api.get('/exam-workflow/submissions/student/me'),
  evaluateSubmission: (id, payload) => api.put(`/exam-workflow/submissions/${id}/evaluate`, payload),
  downloadSubmission: (id) => api.get(`/exam-workflow/submissions/${id}/download`, { responseType: 'blob' })
};

export const chatbotApi = {
  history: () => api.get('/chatbot/history'),
  send: (payload) => api.post('/chatbot', payload)
};

export const complaintApi = {
  getAll: () => api.get('/complaints'),
  getMine: () => api.get('/complaints/me'),
  create: (payload) => api.post('/complaints', payload),
  respond: (id, payload) => api.put(`/complaints/${id}`, payload)
};

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (payload) => api.put('/settings', payload)
};

export const fileApi = {
  getAll: () => api.get('/files'),
  summary: () => api.get('/files/summary'),
  upload: (formData) => api.post('/files', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove: (id) => api.delete(`/files/${id}`)
};
