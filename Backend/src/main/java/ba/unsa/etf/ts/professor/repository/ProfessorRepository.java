package ba.unsa.etf.ts.professor.repository;

import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.professor.models.Professor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProfessorRepository extends JpaRepository<Professor, Long> {

    Optional<Professor> findByUser(User user);
    Optional<Professor> findByUserId(Long userId);
}