// Types
export type Role = 'STUDENT' | 'PROFESSOR' | 'ADMINISTRATOR' | 'DEVELOPER';

export interface User {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  mustChangePassword?: boolean;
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

export interface EnrolledCourses {
  id: number;
  name: string;
  code: string;
  professor: {
    id: number;
    user:User;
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

export interface RegisterAttendanceRequest {
  sessionCode: string;
}

export interface StudentAttendanceReport {
  firstName: string;
  lastName: string;
  studentIndex: string;
  totalSessions: number;
  attendedSessions: number;
  attendancePercentage: number;
}

export interface EnrolledStudent {
  id: number;
  firstName: string;
  lastName: string;
  index: string;
  email: string;
}