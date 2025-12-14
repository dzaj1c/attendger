package ba.unsa.etf.ts.course.repository;

import ba.unsa.etf.ts.course.models.Attendance;
import ba.unsa.etf.ts.course.models.CourseSession;
import ba.unsa.etf.ts.student.models.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByCourseSession(CourseSession courseSession);

    List<Attendance> findByStudent(Student student);

    boolean existsByStudentAndCourseSession(Student student, CourseSession courseSession);

    void deleteAllByCourseSession(CourseSession courseSession);

    void deleteByStudent(Student student);
}