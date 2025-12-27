package ba.unsa.etf.ts.security.config;

import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.security.UserSession;
import ba.unsa.etf.ts.security.UserSessionService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Component
public class SessionAuthenticationFilter extends OncePerRequestFilter {

	private final UserSessionService userSessionService;

	public SessionAuthenticationFilter(UserSessionService userSessionService) {
		this.userSessionService = userSessionService;
	}

	@Override
	protected void doFilterInternal(
			HttpServletRequest request,
			HttpServletResponse response,
			FilterChain filterChain
	) throws ServletException, IOException {

		HttpSession session = request.getSession(false);
		if (session != null) {
			String sessionId = session.getId();
			Optional<UserSession> userSession = userSessionService.findBySessionId(sessionId);

			if (userSession.isPresent() && userSession.get().getExpiresAt().isAfter(LocalDateTime.now())) {
				User user = userSession.get().getUser();
				List<SimpleGrantedAuthority> authorities = Collections.singletonList(
						new SimpleGrantedAuthority("ROLE_" + user.getRole().name())
				);

				UsernamePasswordAuthenticationToken authentication =
						new UsernamePasswordAuthenticationToken(user, null, authorities);

				SecurityContextHolder.getContext().setAuthentication(authentication);
			} else {
				SecurityContextHolder.getContext().setAuthentication(null);
			}
		} else {
			SecurityContextHolder.getContext().setAuthentication(null);
		}

		filterChain.doFilter(request, response);
	}
}