package ba.unsa.etf.ts.student.controllers;

import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.common.dto.AttendanceDto;
import ba.unsa.etf.ts.common.dto.ErrorResponse;
import ba.unsa.etf.ts.course.models.Attendance;
import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.models.CourseSession;
import ba.unsa.etf.ts.course.services.AttendanceService;
import ba.unsa.etf.ts.course.services.CourseService;
import ba.unsa.etf.ts.course.services.CourseSessionService;
import ba.unsa.etf.ts.course.services.EnrollmentService;
import ba.unsa.etf.ts.student.models.Student;
import ba.unsa.etf.ts.student.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.print.attribute.standard.Media;
import java.util.List;

@RestController
@RequestMapping("/api/v1/student")
public class StudentController {

	private final AttendanceService attendanceService;
	private final CourseService courseService;
	private final CourseSessionService courseSessionService;
	private final EnrollmentService enrollmentService;
	private final StudentRepository studentRepository;

	public StudentController(
			AttendanceService attendanceService,
			CourseService courseService,
			CourseSessionService courseSessionService,
			EnrollmentService enrollmentService,
			StudentRepository studentRepository
	) {
		this.attendanceService = attendanceService;
		this.courseService = courseService;
		this.courseSessionService = courseSessionService;
		this.enrollmentService = enrollmentService;
		this.studentRepository = studentRepository;
	}

	@PostMapping(value = "/attendance", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> registerAttendance(@RequestBody RegisterAttendanceRequest request) {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			Student student = studentRepository.findByUser(currentUser)
					.orElseThrow(() -> new RuntimeException("Student not found for current user"));

			CourseSession session = courseSessionService.findBySessionCode(request.sessionCode())
					.orElseThrow(() -> new RuntimeException("Invalid session code"));

			Course course = session.getCourse();
			boolean isEnrolled = enrollmentService.isStudentEnrolled(student, course);
			if (!isEnrolled) {
				throw new RuntimeException("You are not enrolled in this course");
			}

			Attendance attendance = attendanceService.registerAttendance(student, session);

			AttendanceDto response = AttendanceDto.fromAttendance(attendance);
			return ResponseEntity.status(HttpStatus.CREATED).body(response);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping("/courses/{courseId}/attendance")
	public ResponseEntity<?> getMyAttendanceForCourse(@PathVariable Long courseId) {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			Student student = studentRepository.findByUser(currentUser)
					.orElseThrow(() -> new RuntimeException("Student not found for current user"));

			Course course = courseService.findById(courseId)
					.orElseThrow(() -> new RuntimeException("Course not found"));

			boolean isEnrolled = enrollmentService.isStudentEnrolled(student, course);
			if (!isEnrolled) {
				throw new RuntimeException("You are not enrolled in this course");
			}

			List<Attendance> attendanceList = attendanceService.getAttendanceForStudentInCourse(student, course);

			List<AttendanceDto> attendanceDtos = attendanceList.stream()
					.map(AttendanceDto::fromAttendance)
					.toList();

			return ResponseEntity.ok(attendanceDtos);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping("/courses")
	public ResponseEntity<?> getMyEnrolledCourses() {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			Student student = studentRepository.findByUser(currentUser)
					.orElseThrow(() -> new RuntimeException("Student profile not found"));

			List<Course> enrolledCourses = enrollmentService.getEnrolledCoursesForStudent(student);

			return ResponseEntity.ok(enrolledCourses);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	public record RegisterAttendanceRequest(
			String sessionCode
	) {}
}