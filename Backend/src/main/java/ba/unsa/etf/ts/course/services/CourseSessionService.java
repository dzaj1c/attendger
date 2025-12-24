package ba.unsa.etf.ts.course.services;

import ba.unsa.etf.ts.course.models.Attendance;
import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.models.CourseSession;
import ba.unsa.etf.ts.course.models.Enrollment;
import ba.unsa.etf.ts.course.repository.AttendanceRepository;
import ba.unsa.etf.ts.course.repository.CourseSessionRepository;
import ba.unsa.etf.ts.course.repository.EnrollmentRepository;
import ba.unsa.etf.ts.student.models.Student;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class CourseSessionService {

	private final CourseSessionRepository courseSessionRepository;
	private final AttendanceRepository attendanceRepository;
	private final EnrollmentRepository enrollmentRepository;

	public CourseSessionService(
			CourseSessionRepository courseSessionRepository,
			AttendanceRepository attendanceRepository,
			EnrollmentRepository enrollmentRepository
	) {
		this.courseSessionRepository = courseSessionRepository;
		this.attendanceRepository = attendanceRepository;
		this.enrollmentRepository = enrollmentRepository;
	}

	public CourseSession openSession(Course course, LocalDateTime sessionStartTime) {
		String sessionCode = generateUniqueSessionCode();

		CourseSession courseSession = new CourseSession(course, sessionStartTime, null, sessionCode);
		return courseSessionRepository.save(courseSession);
	}

	public CourseSession closeSession(Long sessionId) {
		Optional<CourseSession> sessionOpt = courseSessionRepository.findById(sessionId);
		if (sessionOpt.isEmpty()) {
			throw new RuntimeException("Course session not found");
		}

		CourseSession session = sessionOpt.get();
		if (session.getSessionEndTime() != null) {
			throw new RuntimeException("Session is already closed");
		}

		session.setSessionEndTime(LocalDateTime.now());
		CourseSession savedSession = courseSessionRepository.save(session);

		markAbsentStudents(savedSession);

		return savedSession;
	}

	private void markAbsentStudents(CourseSession session) {
		Course course = session.getCourse();

		List<Enrollment> enrollments = enrollmentRepository.findByCourse(course);

		for (Enrollment enrollment : enrollments) {
			Student student = enrollment.getStudent();

			boolean hasAttendance = attendanceRepository.existsByStudentAndCourseSession(student, session);
			if (!hasAttendance) {
				Attendance absentAttendance = new Attendance(student, session, false);
				attendanceRepository.save(absentAttendance);
			}
		}
	}

	public Optional<CourseSession> findById(Long id) {
		return courseSessionRepository.findById(id);
	}

	public Optional<CourseSession> findBySessionCode(String sessionCode) {
		return courseSessionRepository.findBySessionCode(sessionCode);
	}

	public void deleteSessionsByCourse(Course course) {
		for (CourseSession courseSession : courseSessionRepository.findByCourse(course)) {
			attendanceRepository.deleteAllByCourseSession(courseSession);
		}

		courseSessionRepository.deleteAllByCourse(course);
	}

	private String generateUniqueSessionCode() {
		String sessionCode;
		do {
			sessionCode = generateSessionCode();
		} while (courseSessionRepository.existsBySessionCode(sessionCode));

		return sessionCode;
	}

	private String generateSessionCode() {
		Random random = new Random();
		int code = 100000 + random.nextInt(900000);
		return String.valueOf(code);
	}

	public List<CourseSession> findByCourse(Course course) {
		return courseSessionRepository.findByCourse(course);
	}
}