package ba.unsa.etf.ts.security;

import ba.unsa.etf.ts.user.models.Role;
import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DeveloperAccInitializer implements CommandLineRunner {
        @Value("${app.developer.email:developer@example.com}")
        private String developerEmail;
    private static final Logger LOGGER = LoggerFactory.getLogger(DeveloperAccInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.developer.default-password}")
    private String defaultDeveloperPassword;

    public DeveloperAccInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        createDefaultDeveloperUser();
    }

    private void createDefaultDeveloperUser() {
        if (userRepository.findByRole(Role.DEVELOPER).isEmpty()) {
            if (defaultDeveloperPassword == null || defaultDeveloperPassword.trim().isEmpty()) {
                LOGGER.error("No developer users exist and no default password configured. " +
                    "Please set app.developer.default-password in application properties or environment variables.");
                throw new IllegalStateException();
            }

            String encodedPassword = passwordEncoder.encode(defaultDeveloperPassword);

            User developerUser = new User(
                "developer",
                encodedPassword,
                "System",
                "Developer",
                developerEmail,
                Role.DEVELOPER
            );

            developerUser.setMustChangePassword(false);
            userRepository.save(developerUser);
            LOGGER.info("Created default developer user with username: developer");
        } else {
            LOGGER.info("Developer user already exists, skipping default user creation");
        }
    }
}