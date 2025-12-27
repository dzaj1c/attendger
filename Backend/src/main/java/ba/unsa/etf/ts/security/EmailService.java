package ba.unsa.etf.ts.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    private static final Logger LOGGER = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendBaseUrl;

    @Value("${spring.mail.from:no-reply@example.com}")
    private String fromAddress;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPasswordReset(String to, String token) {
        String resetUrl = frontendBaseUrl + "/password-reset/confirm?token=" + token;

        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(to);
        msg.setFrom(fromAddress);
        msg.setSubject("AttendGer - Instrukcije za resetovanje lozinke");
        msg.setText("Da biste resetovali lozinku, posjetite sljedeći link:\n" + resetUrl + "\n\nAko niste tražili ovo, ignorišite ovu poruku.");

        try {
            mailSender.send(msg);
            LOGGER.info("Sent password reset email to {} from {}", to, fromAddress);
        } catch (Exception ex) {
            LOGGER.error("Failed to send password reset email to {} from {}: {}", to, fromAddress, ex.getMessage(), ex);
            // fallback to logging the token so developer can still use it
            LOGGER.info("Password reset token (fallback) for {}: {}", to, token);
        }
    }

    public void sendNewUserPassword(String to, String password) {
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(to);
        msg.setFrom(fromAddress);
        msg.setSubject("AttendGer - Vaši pristupni podaci");
        msg.setText("Vaš nalog je uspješno kreiran. Evo vaših pristupnih podataka:\n\n" +
                "Email: " + to + "\n" +
                "Privremena lozinka: " + password + "\n\n" +
                "VAŽNO: Morat ćete promijeniti ovu lozinku pri prvoj prijavi.\n\n" +
                "Ako niste očekivali ovu poruku, molimo kontaktirajte administratora.");

        try {
            mailSender.send(msg);
            LOGGER.info("Sent new user password email to {} from {}", to, fromAddress);
        } catch (Exception ex) {
            LOGGER.error("Failed to send new user password email to {} from {}: {}", to, fromAddress, ex.getMessage(), ex);
            // fallback to logging the password so admin can still provide it
            LOGGER.info("New user password (fallback) for {}: {}", to, password);
        }
    }
}
