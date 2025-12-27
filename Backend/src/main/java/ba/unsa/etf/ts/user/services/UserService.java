package ba.unsa.etf.ts.user.services;

import ba.unsa.etf.ts.administrator.models.Administrator;
import ba.unsa.etf.ts.administrator.repositories.AdministratorRepository;
import ba.unsa.etf.ts.security.EmailService;
import ba.unsa.etf.ts.security.PasswordGenerator;
import ba.unsa.etf.ts.security.UserSessionService;
import ba.unsa.etf.ts.user.models.Role;
import ba.unsa.etf.ts.user.models.User;
import ba.unsa.etf.ts.user.repository.UserRepository;
import ba.unsa.etf.ts.professor.models.Professor;
import ba.unsa.etf.ts.professor.repository.ProfessorRepository;
import ba.unsa.etf.ts.student.models.Student;
import ba.unsa.etf.ts.student.repository.StudentRepository;
import ba.unsa.etf.ts.course.services.CourseService;
import ba.unsa.etf.ts.course.services.EnrollmentService;
import ba.unsa.etf.ts.course.services.AttendanceService;
import ba.unsa.etf.ts.course.models.Course;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

	private final UserRepository userRepository;
	private final StudentRepository studentRepository;
	private final ProfessorRepository professorRepository;
	private final AdministratorRepository administratorRepository;
	private final PasswordEncoder passwordEncoder;
	private final CourseService courseService;
	private final EnrollmentService enrollmentService;
	private final AttendanceService attendanceService;
	private final EmailService emailService;
	private final UserSessionService userSessionService;

	public UserService(
			UserRepository userRepository,
			StudentRepository studentRepository,
			ProfessorRepository professorRepository,
			AdministratorRepository administratorRepository,
			PasswordEncoder passwordEncoder,
			CourseService courseService,
			EnrollmentService enrollmentService,
			AttendanceService attendanceService,
			EmailService emailService,
			UserSessionService userSessionService
	) {
		this.userRepository = userRepository;
		this.studentRepository = studentRepository;
		this.professorRepository = professorRepository;
		this.administratorRepository = administratorRepository;
		this.passwordEncoder = passwordEncoder;
		this.courseService = courseService;
		this.enrollmentService = enrollmentService;
		this.attendanceService = attendanceService;
		this.emailService = emailService;
		this.userSessionService = userSessionService;
	}

	public User createUser(
			String password,
			String firstName,
			String lastName,
			String email,
			String index,
			Role role
	) {
		if (userRepository.existsByEmail(email)) {
			throw new RuntimeException("Email već postoji");
		}

		String encodedPassword = passwordEncoder.encode(password);
		User user = new User(encodedPassword, firstName, lastName, email, role);
		user.setMustChangePassword(true);
		User createdUser = userRepository.save(user);

		switch (role) {
			case STUDENT -> studentRepository.save(new Student(createdUser, index));
			case PROFESSOR -> professorRepository.save(new Professor(createdUser));
			case ADMINISTRATOR -> administratorRepository.save(new Administrator(createdUser));
			case DEVELOPER -> throw new IllegalArgumentException();
		}

		return createdUser;
	}

	@Transactional
	public User createUserWithPermissionCheck(
			String firstName,
			String lastName,
			String email,
			String index,
			Role role,
			User currentUser
	) {
		if (role == Role.ADMINISTRATOR && currentUser.getRole() != Role.DEVELOPER) {
			throw new RuntimeException("Samo developeri mogu kreirati administratorske račune");
		}

		if (role == Role.DEVELOPER) {
			throw new RuntimeException("Nije moguće kreirati developerske račune");
		}

		// Generate a random password
		String generatedPassword = PasswordGenerator.generatePassword();

		// Create the user with the generated password
		User user = createUser(generatedPassword, firstName, lastName, email, index, role);

		// Send the password to the user via email
		emailService.sendNewUserPassword(email, generatedPassword);

		return user;
	}

	@Transactional
	public User updateUser(Long id, String firstName, String lastName, String email, Role role) {
		Optional<User> userOpt = userRepository.findById(id);
		if (userOpt.isEmpty()) {
			throw new RuntimeException("Korisnik nije pronađen");
		}

		User user = userOpt.get();

		if (!user.getEmail().equals(email) && userRepository.existsByEmail(email)) {
			throw new RuntimeException("Email već postoji");
		}

		Role oldRole = user.getRole();
		boolean roleChanged = oldRole != role;

		if (roleChanged) {
			handleRoleChange(user, oldRole, role);
		}

		user.setFirstName(firstName);
		user.setLastName(lastName);
		user.setEmail(email);
		user.setRole(role);

		User savedUser = userRepository.saveAndFlush(user);
		
		// Delete sessions AFTER saving to ensure the new role is in the database
		if (roleChanged) {
			userSessionService.deleteByUserId(savedUser.getId());
		}

        return savedUser;
	}

	private void handleRoleChange(User user, Role oldRole, Role newRole) {
		switch (oldRole) {
			case STUDENT -> {
				studentRepository.findByUser(user).ifPresent(student -> {
					attendanceService.deleteByStudent(student);
					enrollmentService.deleteByStudent(student);
					studentRepository.delete(student);
				});
			}
			case PROFESSOR -> {
				professorRepository.findByUser(user).ifPresent(professor -> {
					List<Course> courses = courseService.findByProfessor(professor);
					if (!courses.isEmpty()) {
						throw new RuntimeException("Nije moguće promijeniti rolu. Profesor je idalje dodijeljen kursevima.");
					}
					professorRepository.delete(professor);
				});
			}
			case ADMINISTRATOR -> administratorRepository.findByUser(user)
					.ifPresent(administratorRepository::delete);
		}

		// Add to new repository
		switch (newRole) {
			case STUDENT -> studentRepository.save(new Student(user, "DEFAULT_INDEX")); // You might need to handle the index
			case PROFESSOR -> professorRepository.save(new Professor(user));
			case ADMINISTRATOR -> administratorRepository.save(new Administrator(user));
			case DEVELOPER -> throw new IllegalArgumentException("Nije moguć prelazak u developersku rolu");
		}
	}

	@Transactional
	public User updateUserWithPermissionCheck(Long id, String firstName, String lastName, String email, Role role, User currentUser) {
		Optional<User> userOpt = userRepository.findById(id);
		if (userOpt.isEmpty()) {
			throw new RuntimeException("Korisnik nije pronađen");
		}

		User existingUser = userOpt.get();

		if (role == Role.ADMINISTRATOR && currentUser.getRole() != Role.DEVELOPER) {
			throw new RuntimeException("Samo developeri mogu editovati administratorske račune");
		}

		if (role == Role.DEVELOPER) {
			throw new RuntimeException("Rola se ne može promijeniti u developersku");
		}

		if (existingUser.getRole() == Role.DEVELOPER) {
			throw new RuntimeException("Nije moguće editovati developerske račune");
		}

		if (existingUser.getRole() == Role.ADMINISTRATOR && currentUser.getRole() != Role.DEVELOPER) {
			throw new RuntimeException("Samo developeri mogu editovati administratorske račune");
		}

		return updateUser(id, firstName, lastName, email, role);
	}

	@Transactional
	public User updateUserBasicInfo(Long id, String firstName, String lastName, String email, User currentUser) {
		Optional<User> userOpt = userRepository.findById(id);
		if (userOpt.isEmpty()) {
			throw new RuntimeException("Korisnik nije pronađen");
		}

		User existingUser = userOpt.get();

		// Check permissions for editing
		if (existingUser.getRole() == Role.DEVELOPER) {
			throw new RuntimeException("Nije moguće editovati developerske račune");
		}

		if (existingUser.getRole() == Role.ADMINISTRATOR && currentUser.getRole() != Role.DEVELOPER) {
			throw new RuntimeException("Samo developeri mogu editovati administratorske račune");
		}

		// Update only basic info, keep the same role
		return updateUser(id, firstName, lastName, email, existingUser.getRole());
	}

	public Optional<User> findByEmail(String email) {
		return userRepository.findByEmail(email);
	}

	public List<User> findAll() {
		return userRepository.findAll();
	}

	public void deleteUser(Long id) {
		Optional<User> userOpt = userRepository.findById(id);
		if (userOpt.isEmpty()) {
			throw new RuntimeException("Korisnik nije pronađen");
		}

		User user = userOpt.get();
		userSessionService.deleteByUserId(user.getId());

		switch (user.getRole()) {
			case STUDENT -> {
				Optional<Student> studentOpt = studentRepository.findByUser(user);
				if (studentOpt.isPresent()) {
					Student student = studentOpt.get();

					attendanceService.deleteByStudent(student);
					enrollmentService.deleteByStudent(student);
					studentRepository.delete(student);
				}
				userRepository.delete(user);
			}
			case PROFESSOR -> {
				Optional<Professor> professorOpt = professorRepository.findByUser(user);
				if (professorOpt.isPresent()) {
					Professor professor = professorOpt.get();

					List<Course> courses = courseService.findByProfessor(professor);
					if (!courses.isEmpty()) {
						throw new RuntimeException("Nije moguće obrisati profesora koji ima postojeće kurseve. Prvo prerasporedite ili obrišite kurseve.");
					}

					professorRepository.delete(professor);
				}
				userRepository.delete(user);
			}
			case ADMINISTRATOR -> {
				Optional<Administrator> adminOpt = administratorRepository.findByUser(user);
				adminOpt.ifPresent(administratorRepository::delete);
				userRepository.delete(user);
			}
			case DEVELOPER -> throw new RuntimeException("Nije moguće obrisati developerske račune");
		}
	}

	@Transactional
	public void deleteUserWithPermissionCheck(Long id, User currentUser) {
		Optional<User> userOpt = userRepository.findById(id);
		if (userOpt.isEmpty()) {
			throw new RuntimeException("Korisnik nije pronađen");
		}

		User existingUser = userOpt.get();

		if (existingUser.getRole() == Role.DEVELOPER) {
			throw new RuntimeException("Nije moguće obrisati developerske račune");
		}

		if (existingUser.getRole() == Role.ADMINISTRATOR && currentUser.getRole() != Role.DEVELOPER) {
			throw new RuntimeException("Samo developeri mogu obrisati administratorske račune");
		}

		if (existingUser.getId().equals(currentUser.getId())) {
			throw new RuntimeException("Ne možete obrisati sopstveni račun");
		}

		deleteUser(id);
	}

	public boolean validatePassword(User user, String rawPassword) {
		return passwordEncoder.matches(rawPassword, user.getPassword());
	}

	public void updatePassword(User user, String encodedPassword) {
		user.setPassword(encodedPassword);
		user.setMustChangePassword(false);
		userRepository.save(user);
	}
}
