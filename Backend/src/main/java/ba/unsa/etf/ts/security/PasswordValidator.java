package ba.unsa.etf.ts.security;

import java.util.regex.Pattern;

public class PasswordValidator {
    // At least 8 chars, one upper, one lower, one digit, one special
    private static final Pattern PATTERN = Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$");

    public static boolean isValid(String password) {
        if (password == null) return false;
        return PATTERN.matcher(password).matches();
    }
}
