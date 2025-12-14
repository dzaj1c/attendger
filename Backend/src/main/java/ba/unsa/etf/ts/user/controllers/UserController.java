package ba.unsa.etf.ts.user.controllers;

import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.user.services.UserService;
import ba.unsa.etf.ts.common.dto.ErrorResponse;
import ba.unsa.etf.ts.common.dto.UserDto;
import ba.unsa.etf.ts.security.UserSessionService;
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

    public UserController(UserService userService, UserSessionService userSessionService) {
        this.userService = userService;
        this.userSessionService = userSessionService;
    }

    @PostMapping(value = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Transactional
    public ResponseEntity<?> login(@RequestBody LoginRequest request, HttpSession session) {
        Optional<User> userOpt = userService.findByUsername(request.username());

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Invalid username or password"));
        }

        User user = userOpt.get();
        if (!userService.validatePassword(user, request.password())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Invalid username or password"));
        }

        userSessionService.deleteByUser(user);
        userSessionService.createSession(session.getId(), user, 30);

        UserDto userDto = UserDto.fromUser(user);
        return ResponseEntity.ok(userDto);
    }

    @PostMapping(value = "/logout", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Transactional
    public ResponseEntity<?> logout(HttpSession session) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = (User) authentication.getPrincipal();

        userSessionService.deleteByUser(currentUser);

        session.invalidate();
        SecurityContextHolder.getContext().setAuthentication(null);

        return ResponseEntity.noContent().build();
    }

    public record LoginRequest(
        String username,
        String password
    ) {}
}