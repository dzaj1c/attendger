package ba.unsa.etf.ts.professor.controllers;

import ba.unsa.etf.ts.common.dto.AttendanceDto;
import ba.unsa.etf.ts.common.dto.CourseDto;
import ba.unsa.etf.ts.common.dto.CourseSessionDto;
import ba.unsa.etf.ts.common.dto.ErrorResponse;
import ba.unsa.etf.ts.course.models.Attendance;
import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.models.CourseSession;
import ba.unsa.etf.ts.course.services.AttendanceService;
import ba.unsa.etf.ts.course.services.CourseService;
import ba.unsa.etf.ts.course.services.CourseSessionService;
import ba.unsa.etf.ts.course.services.EnrollmentService;
import ba.unsa.etf.ts.professor.models.Professor;
import ba.unsa.etf.ts.professor.repository.ProfessorRepository;
import ba.unsa.etf.ts.user.models.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping(value = "/api/v1/professor")
public class ProfessorController {

	private final CourseService courseService;
	private final CourseSessionService courseSessionService;
	private final AttendanceService attendanceService;
	private final ProfessorRepository professorRepository;
	private final EnrollmentService enrollmentService;

	public ProfessorController(
			CourseService courseService,
			CourseSessionService courseSessionService,
			AttendanceService attendanceService,
			ProfessorRepository professorRepository,
			EnrollmentService enrollmentService
	) {
		this.courseService = courseService;
		this.courseSessionService = courseSessionService;
		this.attendanceService = attendanceService;
		this.professorRepository = professorRepository;
		this.enrollmentService = enrollmentService;
	}

	@GetMapping("/courses")
	public ResponseEntity<?> getProfessorCourses() {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			Professor professor = professorRepository.findByUser(currentUser)
					.orElseThrow(() -> new RuntimeException("Profesor nije pronađen za trenutnog korisnika"));

			List<Course> courses = courseService.findByProfessor(professor);

			List<CourseDto> courseDtos = courses.stream()
					.map(CourseDto::fromCourse)
					.toList();

			return ResponseEntity.ok(courseDtos);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@PostMapping(value = "/courses/{courseId}/sessions", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> openSession(@PathVariable Long courseId) {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			Professor professor = professorRepository.findByUser(currentUser)
					.orElseThrow(() -> new RuntimeException("Profesor nije pronađen za trenutnog korisnika"));

			Course course = courseService.findById(courseId)
					.orElseThrow(() -> new RuntimeException("Kurs nije pronađen"));

			if (!course.getProfessor().equals(professor)) {
				throw new RuntimeException("Možete otvoriti sesije samo za sopstvene kurseve");
			}

			CourseSession session = courseSessionService.openSession(
					course,
					LocalDateTime.now()
			);

			CourseSessionDto response = CourseSessionDto.fromCourseSession(session);
			return ResponseEntity.status(HttpStatus.CREATED).body(response);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@PutMapping(value = "/sessions/{sessionId}/close", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> closeSession(@PathVariable Long sessionId) {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			Professor professor = professorRepository.findByUser(currentUser)
					.orElseThrow(() -> new RuntimeException("Profesor nije pronađen za trenutnog korisnika"));

			CourseSession existingSession = courseSessionService.findById(sessionId)
					.orElseThrow(() -> new RuntimeException("Sesija nije pronađena"));

			if (!existingSession.getCourse().getProfessor().equals(professor)) {
				throw new RuntimeException("Možete zatvoriti samo sopstvene sesije");
			}

			CourseSession closedSession = courseSessionService.closeSession(sessionId);

			CourseSessionDto response = CourseSessionDto.fromCourseSession(closedSession);
			return ResponseEntity.ok(response);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping(value = "/sessions/active")
	public ResponseEntity<?> getActiveSessions() {
		try {
			Professor professor = getAuthenticatedProfessor();
			List<Course> courses = courseService.findByProfessor(professor);
			List<CourseSession> allActiveSessions = new java.util.ArrayList<>();

			for (Course course : courses) {
				allActiveSessions.addAll(courseSessionService.findByCourseAndSessionEndTimeIsNull(course));
			}

			List<CourseSessionDto> response = allActiveSessions.stream()
					.map(CourseSessionDto::fromCourseSession)
					.toList();

			return ResponseEntity.ok(response);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping(value = "/sessions/{sessionId}/attendance")
	public ResponseEntity<?> getSessionAttendance(@PathVariable Long sessionId) {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			Professor professor = professorRepository.findByUser(currentUser)
					.orElseThrow(() -> new RuntimeException("Profesor nije pronađen za trenutnog korisnika"));

			CourseSession session = courseSessionService.findById(sessionId)
					.orElseThrow(() -> new RuntimeException("Sesija nije pronađena"));

			if (!session.getCourse().getProfessor().equals(professor)) {
				throw new RuntimeException("Možete pregledati prisustvo samo za sopstvene sesije");
			}

			List<Attendance> attendanceList = attendanceService.getAttendanceForSession(session);

			List<AttendanceDto> attendanceDtos = attendanceList.stream()
					.map(AttendanceDto::fromAttendance)
					.toList();

			return ResponseEntity.ok(attendanceDtos);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@PutMapping(value = "/attendance/{attendanceId}", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> updateAttendanceStatus(
			@PathVariable Long attendanceId,
			@RequestBody UpdateAttendanceRequest request
	) {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			Professor professor = professorRepository.findByUser(currentUser)
					.orElseThrow(() -> new RuntimeException("Profesor nije pronađen za trenutnog korisnika"));

			Attendance existingAttendance = attendanceService.findById(attendanceId)
					.orElseThrow(() -> new RuntimeException("Zapis o prisustvu nije pronađen"));

			if (!existingAttendance.getCourseSession().getCourse().getProfessor().equals(professor)) {
				throw new RuntimeException("Možete ažurirati prisustvo samo za sopstvene sesije");
			}

			Attendance updatedAttendance = attendanceService.updateAttendanceStatus(attendanceId, request.present());

			AttendanceDto response = AttendanceDto.fromAttendance(updatedAttendance);
			return ResponseEntity.ok(response);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping("/courses/{courseId}/students")
	public ResponseEntity<?> getCourseStudents(@PathVariable Long courseId) {
		try {
			Professor professor = getAuthenticatedProfessor();
			Course course = courseService.findById(courseId)
					.orElseThrow(() -> new RuntimeException("Kurs nije pronađen"));

			if (!course.getProfessor().equals(professor)) {
				throw new RuntimeException("Pristup odbijen: Ovo nije vaš kurs");
			}

			return ResponseEntity.ok(enrollmentService.getEnrolledStudents(course));
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping("/courses/{courseId}/sessions")
	public ResponseEntity<?> getCourseSessions(@PathVariable Long courseId) {
		try {
			Professor professor = getAuthenticatedProfessor();
			Course course = courseService.findById(courseId)
					.orElseThrow(() -> new RuntimeException("Kurs nije pronađen"));

			if (!course.getProfessor().equals(professor)) {
				throw new RuntimeException("Pristup odbijen");
			}

			List<CourseSession> sessions = courseSessionService.findByCourse(course);
			return ResponseEntity.ok(sessions.stream().map(CourseSessionDto::fromCourseSession).toList());
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping("/courses/{courseId}/attendance-report")
	public ResponseEntity<?> getCourseAttendanceReport(@PathVariable Long courseId) {
		try {
			Professor professor = getAuthenticatedProfessor();
			Course course = courseService.findById(courseId)
					.orElseThrow(() -> new RuntimeException("Kurs nije pronađen"));

			if (!course.getProfessor().equals(professor)) {
				throw new RuntimeException("Pristup odbijen");
			}

			return ResponseEntity.ok(attendanceService.generateCourseReport(course));
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new ErrorResponse(e.getMessage()));
		}
	}

	private Professor getAuthenticatedProfessor() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		User currentUser = (User) authentication.getPrincipal();
		return professorRepository.findByUser(currentUser)
				.orElseThrow(() -> new RuntimeException("Profesor nije pronađen"));
	}

	public record UpdateAttendanceRequest(
			boolean present
	) {}
}
