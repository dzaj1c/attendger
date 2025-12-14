package ba.unsa.etf.ts.course.repository;

import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.professor.models.Professor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    boolean existsByCode(String code);

    boolean existsByName(String name);

    List<Course> findByProfessor(Professor professor);
}