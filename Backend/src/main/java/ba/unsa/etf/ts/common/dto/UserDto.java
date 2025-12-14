package ba.unsa.etf.ts.common.dto;

import ba.unsa.etf.ts.user.models.Role;
import ba.unsa.etf.ts.user.models.User;

public record UserDto(
    Long id,
    String username,
    String firstName,
    String lastName,
    String email,
    Role role
) {
    public static UserDto fromUser(User user) {
        return new UserDto(
            user.getId(),
            user.getUsername(),
            user.getFirstName(),
            user.getLastName(),
            user.getEmail(),
            user.getRole()
        );
    }
}