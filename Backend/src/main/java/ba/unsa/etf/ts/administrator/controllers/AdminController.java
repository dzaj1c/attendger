package ba.unsa.etf.ts.administrator.controllers;

import ba.unsa.etf.ts.common.dto.CourseDto;
import ba.unsa.etf.ts.common.dto.ErrorResponse;
import ba.unsa.etf.ts.common.dto.UserDto;
import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.models.Enrollment;
import ba.unsa.etf.ts.course.services.CourseService;
import ba.unsa.etf.ts.course.services.EnrollmentService;
import ba.unsa.etf.ts.professor.models.Professor;
import ba.unsa.etf.ts.professor.repository.ProfessorRepository;
import ba.unsa.etf.ts.student.models.Student;
import ba.unsa.etf.ts.student.repository.StudentRepository;
import ba.unsa.etf.ts.user.models.Role;
import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.user.services.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

	private final UserService userService;
	private final CourseService courseService;
	private final EnrollmentService enrollmentService;
	private final ProfessorRepository professorRepository;
	private final StudentRepository studentRepository;

	public AdminController(
			UserService userService,
			CourseService courseService,
			EnrollmentService enrollmentService,
			ProfessorRepository professorRepository,
			StudentRepository studentRepository
	) {
		this.userService = userService;
		this.courseService = courseService;
		this.enrollmentService = enrollmentService;
		this.professorRepository = professorRepository;
		this.studentRepository = studentRepository;
	}

	@PostMapping(value = "/users", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> createUser(@RequestBody CreateUserRequest request) {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			User user = userService.createUserWithPermissionCheck(
					request.firstName(),
					request.lastName(),
					request.email(),
					request.index(),
					request.role(),
					currentUser
			);

			UserDto response = UserDto.fromUser(user);
			return ResponseEntity.status(HttpStatus.CREATED).body(response);
		} catch (RuntimeException e) {
			HttpStatus status = e.getMessage().contains("Samo developeri") || e.getMessage().contains("Nije moguće") ? 
								HttpStatus.FORBIDDEN : HttpStatus.BAD_REQUEST;
			return ResponseEntity.status(status).body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping("/users")
	public ResponseEntity<List<UserDto>> getAllUsers() {
		List<User> users = userService.findAll();
		List<UserDto> userDtos = users.stream()
				.map(UserDto::fromUser)
				.toList();

		return ResponseEntity.ok(userDtos);
	}

	@PutMapping(value = "/users/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UpdateUserRequest request) {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			User updatedUser = userService.updateUserBasicInfo(
					id,
					request.firstName(),
					request.lastName(),
					request.email(),
					currentUser
			);

			UserDto response = UserDto.fromUser(updatedUser);
			return ResponseEntity.ok(response);
		} catch (RuntimeException e) {
			HttpStatus status = e.getMessage().contains("Samo developeri") || e.getMessage().contains("Nije moguće") ? 
								HttpStatus.FORBIDDEN : HttpStatus.BAD_REQUEST;
			return ResponseEntity.status(status).body(new ErrorResponse(e.getMessage()));
		}
	}

	@DeleteMapping(value = "/users/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> deleteUser(@PathVariable Long id) {
		try {
			Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
			User currentUser = (User) authentication.getPrincipal();

			userService.deleteUserWithPermissionCheck(id, currentUser);
			return ResponseEntity.noContent().build();
		} catch (RuntimeException e) {
			HttpStatus status = e.getMessage().contains("Samo developeri") || e.getMessage().contains("Nije moguće") ? 
								HttpStatus.FORBIDDEN : HttpStatus.BAD_REQUEST;
			return ResponseEntity.status(status)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@PostMapping(value = "/courses", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> createCourse(@RequestBody CreateCourseRequest request) {
		try {
			Professor professor = professorRepository.findByUserId(request.professorId())
					.orElseThrow(() -> new RuntimeException("Profesor nije pronađen"));

			Course course = courseService.createCourse(
					request.name(),
					request.code(),
					professor
			);

			CourseDto response = CourseDto.fromCourse(course);
			return ResponseEntity.status(HttpStatus.CREATED).body(response);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping("/courses")
	public ResponseEntity<List<CourseDto>> getAllCourses() {
		List<Course> courses = courseService.findAll();
		List<CourseDto> courseDtos = courses.stream()
				.map(CourseDto::fromCourse)
				.toList();

		return ResponseEntity.ok(courseDtos);
	}

	@PutMapping(value = "/courses/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> updateCourse(@PathVariable Long id, @RequestBody UpdateCourseRequest request) {
		try {
			Professor professor = professorRepository.findByUserId(request.professorId())
					.orElseThrow(() -> new RuntimeException("Profesor nije pronađen"));

			Course updatedCourse = courseService.updateCourse(
					id,
					request.name(),
					request.code(),
					professor
			);

			CourseDto response = CourseDto.fromCourse(updatedCourse);
			return ResponseEntity.ok(response);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@DeleteMapping(value = "/courses/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
		try {
			courseService.deleteCourse(id);
			return ResponseEntity.noContent().build();
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@PostMapping(value = "/enrollments", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> enrollStudent(@RequestBody EnrollStudentRequest request) {
		try {
			Student student = studentRepository.findByUserId(request.studentId())
					.orElseThrow(() -> new RuntimeException("Student nije pronađen"));

			Course course = courseService.findById(request.courseId())
					.orElseThrow(() -> new RuntimeException("Kurs nije pronađen"));

			Enrollment enrollment = enrollmentService.enrollStudent(student, course);
			return ResponseEntity.status(HttpStatus.CREATED).body(new EnrollmentResponse(
					enrollment.getId(),
					UserDto.fromUser(student.getUser()),
					CourseDto.fromCourse(course)
			));
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@DeleteMapping(value = "/enrollments", consumes = MediaType.APPLICATION_JSON_VALUE)
	public ResponseEntity<?> unenrollStudent(@RequestBody UnenrollStudentRequest request) {
		try {
			Student student = studentRepository.findByUserId(request.studentId())
					.orElseThrow(() -> new RuntimeException("Student nije pronađen"));

			Course course = courseService.findById(request.courseId())
					.orElseThrow(() -> new RuntimeException("Kurs nije pronađen"));

			enrollmentService.unenrollStudent(student, course);
			return ResponseEntity.noContent().build();
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse(e.getMessage()));
		}
	}

	@GetMapping("/enrollments/student/{studentId}")
	public ResponseEntity<?> getStudentEnrollments(@PathVariable Long studentId) {
		try {
			Student student = studentRepository.findById(studentId)
					.orElseThrow(() -> new RuntimeException("Student nije pronađen"));

			List<Enrollment> enrollments = enrollmentService.getStudentEnrollments(student);
			List<CourseDto> courses = enrollments.stream()
					.map(enrollment -> CourseDto.fromCourse(enrollment.getCourse()))
					.toList();

			return ResponseEntity.ok(courses);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse("Greška pri dobavljanju upisa studenta: " + e.getMessage()));
		}
	}

	@GetMapping("/enrollments/course/{courseId}")
	public ResponseEntity<?> getCourseEnrollments(@PathVariable Long courseId) {
		try {
			Course course = courseService.findById(courseId)
					.orElseThrow(() -> new RuntimeException("Kurs nije pronađen"));

			List<Enrollment> enrollments = enrollmentService.getCourseEnrollments(course);
			List<UserDto> students = enrollments.stream()
					.map(enrollment -> UserDto.fromUser(enrollment.getStudent().getUser()))
					.toList();

			return ResponseEntity.ok(students);
		} catch (RuntimeException e) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(new ErrorResponse("Greška pri dobavljanju upisa na kurs: " + e.getMessage()));
		}
	}

	public record CreateUserRequest(
			String firstName,
			String lastName,
			String email,
			String index,
			Role role
	) {}

	public record UpdateUserRequest(
			String firstName,
			String lastName,
			String email
	) {}

	public record CreateCourseRequest(
			String name,
			String code,
			Long professorId
	) {}

	public record UpdateCourseRequest(
			String name,
			String code,
			Long professorId
	) {}

	public record EnrollStudentRequest(
			Long studentId,
			Long courseId
	) {}

	public record UnenrollStudentRequest(
			Long studentId,
			Long courseId
	) {}

	public record EnrollmentResponse(
			Long id,
			UserDto student,
			CourseDto course
	) {}
}