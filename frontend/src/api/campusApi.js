import api from './client';

export const authApi = {
  login: (payload) => api.post('/auth/login', payload),
  register: (payload) => api.post('/auth/register', payload),
  me: () => api.get('/auth/me')
};

export const adminApi = {
  stats: () => api.get('/admin/stats'),
  users: () => api.get('/admin/users'),
  pendingUsers: () => api.get('/admin/users/pending'),
  updateUserStatus: (userId, status) => api.put(`/admin/users/${userId}/status`, null, { params: { status } })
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
  create: (payload) => api.post('/announcements', payload)
};

export const notificationApi = {
  getAll: () => api.get('/notifications'),
  markRead: (notificationId) => api.put(`/notifications/${notificationId}/read`)
};
