package ba.unsa.etf.ts.course.repository;

import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.models.CourseSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseSessionRepository extends JpaRepository<CourseSession, Long> {

    Optional<CourseSession> findBySessionCode(String sessionCode);

    boolean existsBySessionCode(String sessionCode);

    void deleteAllByCourse(Course course);

    List<CourseSession> findByCourse(Course course);

    List<CourseSession> findByCourseAndSessionEndTimeIsNull(Course course);
}