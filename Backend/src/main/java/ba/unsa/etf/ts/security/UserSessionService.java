package ba.unsa.etf.ts.security;

import ba.unsa.etf.ts.user.models.User;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class UserSessionService {

    private final UserSessionRepository userSessionRepository;

    public UserSessionService(UserSessionRepository userSessionRepository) {
        this.userSessionRepository = userSessionRepository;
    }

    public UserSession createSession(String sessionId, User user, int sessionTimeoutMinutes) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(sessionTimeoutMinutes);

        UserSession userSession = new UserSession(sessionId, user, now, expiresAt);
        return userSessionRepository.save(userSession);
    }

    public Optional<UserSession> findBySessionId(String sessionId) {
        return userSessionRepository.findBySessionId(sessionId);
    }

    public void deleteByUserId(Long userId) {
        userSessionRepository.deleteByUserId(userId);
    }
}
