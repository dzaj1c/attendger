package ba.unsa.etf.ts.course.repository;

import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.models.Enrollment;
import ba.unsa.etf.ts.student.models.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    Optional<Enrollment> findByStudentAndCourse(Student student, Course course);

    List<Enrollment> findByStudent(Student student);

    List<Enrollment> findByCourse(Course course);

    boolean existsByStudentAndCourse(Student student, Course course);

    void deleteByCourse(Course course);

    void deleteByStudent(Student student);
}