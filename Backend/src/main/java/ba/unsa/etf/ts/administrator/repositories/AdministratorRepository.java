package ba.unsa.etf.ts.administrator.repositories;

import ba.unsa.etf.ts.administrator.models.Administrator;
import ba.unsa.etf.ts.user.models.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdministratorRepository extends JpaRepository<Administrator, Long> {

    Optional<Administrator> findByUser(User user);
}
