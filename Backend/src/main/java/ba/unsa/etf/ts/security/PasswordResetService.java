package ba.unsa.etf.ts.security;

import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;

@Service
public class PasswordResetService {
    private static final Logger LOGGER = LoggerFactory.getLogger(PasswordResetService.class);
    private final PasswordResetTokenRepository tokenRepository;
    private final UserRepository userRepository;

    public PasswordResetService(PasswordResetTokenRepository tokenRepository, UserRepository userRepository) {
        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public String createTokenForEmail(String email) {
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return null;

        String token = generateToken();
        PasswordResetToken prt = new PasswordResetToken(token, user, Instant.now().plus(1, ChronoUnit.HOURS));
        tokenRepository.save(prt);

        // In real app: send email. For now log token so developer can use it.
        LOGGER.info("Password reset token for {}: {}", email, token);
        return token;
    }

    public User validateTokenAndGetUser(String token) {
        return tokenRepository.findByToken(token)
            .filter(t -> t.getExpiresAt().isAfter(Instant.now()))
            .map(PasswordResetToken::getUser)
            .orElse(null);
    }

    @Transactional
    public boolean resetPassword(String token, String encodedPassword) {
        var opt = tokenRepository.findByToken(token);
        if (opt.isEmpty()) return false;

        PasswordResetToken prt = opt.get();
        if (prt.getExpiresAt().isBefore(Instant.now())) return false;

        User user = prt.getUser();
        user.setPassword(encodedPassword);
        user.setMustChangePassword(false);
        userRepository.save(user);

        tokenRepository.delete(prt);
        return true;
    }

    private String generateToken() {
        byte[] b = new byte[32];
        new SecureRandom().nextBytes(b);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }
}
