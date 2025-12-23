package ba.unsa.etf.ts.student.repository;

import ba.unsa.etf.ts.professor.models.Professor;
import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.student.models.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByUser(User user);
    Optional<Student> findByUserId(Long userId);
}