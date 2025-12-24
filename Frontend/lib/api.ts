// lib/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000/api/v1';

// Types
export type Role = 'STUDENT' | 'PROFESSOR' | 'ADMINISTRATOR' | 'DEVELOPER';

export interface User {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  index?: string;
}

export interface Course {
  id: number;
  name: string;
  code: string;
  professor: {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    role: Role;
  };
}

export interface CourseSession {
  id: number;
  course: Course;
  sessionStartTime: string;
  sessionEndTime: string | null;
  sessionCode: string;
}

export interface Attendance {
  id: number;
  student: User;
  courseSession: CourseSession;
  timestamp: string;
  present: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  index?: string;
  role: Role;
}

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}

export interface CreateCourseRequest {
  name: string;
  code: string;
  professorId: number;
}

export interface UpdateCourseRequest {
  name: string;
  code: string;
  professorId: number;
}

export interface EnrollmentRequest {
  studentId: number;
  courseId: number;
}

export interface UpdateAttendanceRequest {
  present: boolean;
}

export interface StudentAttendanceReport {
  firstName: string;
  lastName: string;
  studentIndex: string;
  totalSessions: number;
  attendedSessions: number;
  attendancePercentage: number;
}

// Interface for a simplified Student view (often used in course lists)
export interface EnrolledStudent {
  id: number;
  firstName: string;
  lastName: string;
  index: string;
  email: string;
}

// API Helper
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include', 
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// Auth API
export const authAPI = {
  login: (data: LoginRequest) => 
    fetchAPI('/user/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logout: () => 
    fetchAPI('/user/logout', {
      method: 'POST',
      body: JSON.stringify({}),
    }),
};

// User API
export const userAPI = {
  getAll: (): Promise<User[]> => 
    fetchAPI('/admin/users'),

  create: (data: CreateUserRequest): Promise<User> => 
    fetchAPI('/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: UpdateUserRequest): Promise<User> => 
    fetchAPI(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: number): Promise<null> => 
    fetchAPI(`/admin/users/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({}),
    }),
};

// Course API
export const courseAPI = {
  getAll: (): Promise<Course[]> => 
    fetchAPI('/admin/courses'),

  create: (data: CreateCourseRequest): Promise<Course> => 
    fetchAPI('/admin/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: UpdateCourseRequest): Promise<Course> => 
    fetchAPI(`/admin/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: number): Promise<null> => 
    fetchAPI(`/admin/courses/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({}),
    }),
};

// Enrollment API
export const enrollmentAPI = {
  enroll: (data: EnrollmentRequest) => 
    fetchAPI('/admin/enrollments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  unenroll: (data: EnrollmentRequest): Promise<null> => 
    fetchAPI('/admin/enrollments', {
      method: 'DELETE',
      body: JSON.stringify(data),
    }),

  getStudentEnrollments: (studentId: number): Promise<Course[]> => 
    fetchAPI(`/admin/enrollments/student/${studentId}`),

  getCourseEnrollments: (courseId: number): Promise<User[]> => 
    fetchAPI(`/admin/enrollments/course/${courseId}`),
};

// Professor API
export const professorAPI = {
  getCourses: (): Promise<Course[]> => 
    fetchAPI('/professor/courses'),

  openSession: (courseId: number): Promise<CourseSession> => 
    fetchAPI(`/professor/courses/${courseId}/sessions`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  closeSession: (sessionId: number): Promise<CourseSession> => 
    fetchAPI(`/professor/sessions/${sessionId}/close`, {
      method: 'PUT',
      body: JSON.stringify({}),
    }),

  getSessionAttendance: (sessionId: number): Promise<Attendance[]> => 
    fetchAPI(`/professor/sessions/${sessionId}/attendance`),

  updateAttendanceStatus: (attendanceId: number, data: UpdateAttendanceRequest): Promise<Attendance> => 
    fetchAPI(`/professor/attendance/${attendanceId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

    getCourseStudents: (courseId: number): Promise<EnrolledStudent[]> => 
    fetchAPI(`/professor/courses/${courseId}/students`),

  getCourseSessions: (courseId: number): Promise<CourseSession[]> => 
    fetchAPI(`/professor/courses/${courseId}/sessions`),

  getCourseAttendanceReport: (courseId: number): Promise<StudentAttendanceReport[]> => 
    fetchAPI(`/professor/courses/${courseId}/attendance-report`),
};