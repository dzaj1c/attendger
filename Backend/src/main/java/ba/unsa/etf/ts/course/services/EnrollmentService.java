package ba.unsa.etf.ts.course.services;

import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.models.Enrollment;
import ba.unsa.etf.ts.course.repository.EnrollmentRepository;
import ba.unsa.etf.ts.student.models.Student;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository) {
        this.enrollmentRepository = enrollmentRepository;
    }

    public Enrollment enrollStudent(Student student, Course course) {
        if (enrollmentRepository.existsByStudentAndCourse(student, course)) {
            throw new RuntimeException("Student is already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment(student, course);
        return enrollmentRepository.save(enrollment);
    }

    public void unenrollStudent(Student student, Course course) {
        Optional<Enrollment> enrollmentOpt = enrollmentRepository.findByStudentAndCourse(student, course);
        if (enrollmentOpt.isEmpty()) {
            throw new RuntimeException("Student is not enrolled in this course");
        }

        enrollmentRepository.delete(enrollmentOpt.get());
    }

    public List<Enrollment> getStudentEnrollments(Student student) {
        return enrollmentRepository.findByStudent(student);
    }

    public List<Enrollment> getCourseEnrollments(Course course) {
        return enrollmentRepository.findByCourse(course);
    }

    public boolean isStudentEnrolled(Student student, Course course) {
        return enrollmentRepository.existsByStudentAndCourse(student, course);
    }

    public void deleteByCourse(Course course) {
        enrollmentRepository.deleteByCourse(course);
    }

    @Transactional
    public void deleteByStudent(Student student) {
        enrollmentRepository.deleteByStudent(student);
    }

    public List<Student> getEnrolledStudents(Course course) {
        List<Enrollment> enrollments = enrollmentRepository.findByCourse(course);
        return enrollments.stream()
                .map(Enrollment::getStudent)
                .toList();
    }

    public List<Course> getEnrolledCoursesForStudent(Student student) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudent(student);

        return enrollments.stream()
                .map(Enrollment::getCourse)
                .toList();
    }
}