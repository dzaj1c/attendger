package ba.unsa.etf.ts.course.services;

import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.repository.CourseRepository;
import ba.unsa.etf.ts.professor.models.Professor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CourseService {

	private final CourseRepository courseRepository;
	private final CourseSessionService courseSessionService;
	private final EnrollmentService enrollmentService;

	public CourseService(
			CourseRepository courseRepository,
			CourseSessionService courseSessionService,
			EnrollmentService enrollmentService
	) {
		this.courseRepository = courseRepository;
		this.courseSessionService = courseSessionService;
		this.enrollmentService = enrollmentService;
	}

	public Course createCourse(String name, String code, Professor professor) {
		if (courseRepository.existsByCode(code)) {
			throw new RuntimeException("Course code already exists");
		}

		if (courseRepository.existsByName(name)) {
			throw new RuntimeException("Course name already exists");
		}

		Course course = new Course(name, code, professor);
		return courseRepository.save(course);
	}

	public Course updateCourse(Long id, String name, String code, Professor professor) {
		Optional<Course> courseOpt = courseRepository.findById(id);
		if (courseOpt.isEmpty()) {
			throw new RuntimeException("Course not found");
		}

		Course course = courseOpt.get();

		if (!course.getCode().equals(code) && courseRepository.existsByCode(code)) {
			throw new RuntimeException("Course code already exists");
		}

		if (!course.getName().equals(name) && courseRepository.existsByName(name)) {
			throw new RuntimeException("Course name already exists");
		}

		course.setName(name);
		course.setCode(code);
		course.setProfessor(professor);

		return courseRepository.save(course);
	}

	@Transactional
	public void deleteCourse(Long id) {
		Optional<Course> courseOpt = courseRepository.findById(id);
		if (courseOpt.isEmpty()) {
			throw new RuntimeException("Course not found");
		}

		courseSessionService.deleteSessionsByCourse(courseOpt.get());
		enrollmentService.deleteByCourse(courseOpt.get());
		courseRepository.deleteById(id);
	}

	public Optional<Course> findById(Long id) {
		return courseRepository.findById(id);
	}

	public List<Course> findAll() {
		return courseRepository.findAll();
	}

	public List<Course> findByProfessor(Professor professor) {
		return courseRepository.findByProfessor(professor);
	}
}