package ba.unsa.etf.ts.user.controllers;

import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.user.services.UserService;
import ba.unsa.etf.ts.common.dto.ErrorResponse;
import ba.unsa.etf.ts.common.dto.UserDto;
import ba.unsa.etf.ts.security.UserSessionService;
import ba.unsa.etf.ts.security.PasswordResetService;
import ba.unsa.etf.ts.security.PasswordValidator;
import ba.unsa.etf.ts.course.services.CourseSessionService;
import org.springframework.security.crypto.password.PasswordEncoder;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

@RestController
@RequestMapping("/api/v1/user")
public class UserController {

    private final UserService userService;
    private final UserSessionService userSessionService;
    private final PasswordResetService passwordResetService;
    private final PasswordEncoder passwordEncoder;
    private final CourseSessionService courseSessionService;

    public UserController(UserService userService, UserSessionService userSessionService, PasswordResetService passwordResetService, PasswordEncoder passwordEncoder, CourseSessionService courseSessionService) {
        this.userService = userService;
        this.userSessionService = userSessionService;
        this.passwordResetService = passwordResetService;
        this.passwordEncoder = passwordEncoder;
        this.courseSessionService = courseSessionService;
    }

    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Transactional
    public ResponseEntity<?> login(@RequestBody LoginRequest request, HttpSession session) {
        Optional<User> userOpt = userService.findByUsername(request.username());

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Neispravno korisničko ime ili lozinka"));
        }

        User user = userOpt.get();
        if (!userService.validatePassword(user, request.password())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Neispravno korisničko ime ili lozinka"));
        }

        userSessionService.deleteByUser(user);
        userSessionService.createSession(session.getId(), user, 30);

        UserDto userDto = UserDto.fromUser(user);
        return ResponseEntity.ok(userDto);
    }

    @PostMapping(value = "/change-password", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Transactional
    public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Neautorizirano"));
        }

        User currentUser = (User) authentication.getPrincipal();

        if (!userService.validatePassword(currentUser, request.currentPassword())) {
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("Trenutna lozinka nije ispravna"));
        }

        if (!PasswordValidator.isValid(request.newPassword())) {
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("Lozinka ne ispunjava zahtjeve složenosti"));
        }

        String encoded = passwordEncoder.encode(request.newPassword());
        userService.updatePassword(currentUser, encoded);

        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/password-reset-request", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> passwordResetRequest(@RequestBody ResetRequest request) {
        // create token and (for now) log it. Always return 204 to avoid enumeration
        passwordResetService.createTokenForEmail(request.email());
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/password-reset", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Transactional
    public ResponseEntity<?> passwordReset(@RequestBody ResetConfirmRequest request) {
        if (!PasswordValidator.isValid(request.newPassword())) {
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("Lozinka ne ispunjava zahtjeve složenosti"));
        }

        String encoded = passwordEncoder.encode(request.newPassword());
        boolean ok = passwordResetService.resetPassword(request.token(), encoded);
        
        if (!ok) {
            return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse("Token nije ispravan ili je istekao"));
        }

        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/logout", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Transactional
    public ResponseEntity<?> logout(HttpSession session) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = (User) authentication.getPrincipal();

        // Close any active sessions if it's a professor
        try {
            courseSessionService.closeActiveSessionsForProfessor(currentUser);
        } catch (Exception e) {
            // Log error but don't fail logout? Or maybe fail it?
            // Safer to just log and continue, we don't want to block logout.
            e.printStackTrace();
        }

        userSessionService.deleteByUser(currentUser);

        session.invalidate();
        SecurityContextHolder.getContext().setAuthentication(null);

        return ResponseEntity.noContent().build();
    }

    @org.springframework.web.bind.annotation.GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Niste prijavljeni"));
        }

        User currentUser = (User) authentication.getPrincipal();
        return ResponseEntity.ok(UserDto.fromUser(currentUser));
    }

    public record LoginRequest(
        String username,
        String password
    ) {}

    public record ChangePasswordRequest(String currentPassword, String newPassword) {}

    public record ResetRequest(String email) {}

    public record ResetConfirmRequest(String token, String newPassword) {}
}