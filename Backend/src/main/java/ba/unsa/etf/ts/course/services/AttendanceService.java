package ba.unsa.etf.ts.course.services;

import ba.unsa.etf.ts.common.dto.StudentAttendanceReportDto;
import ba.unsa.etf.ts.course.models.Attendance;
import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.models.CourseSession;
import ba.unsa.etf.ts.course.repository.AttendanceRepository;
import ba.unsa.etf.ts.student.models.Student;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final CourseSessionService courseSessionService;
    private final EnrollmentService enrollmentService;

    public AttendanceService(AttendanceRepository attendanceRepository,
                             CourseSessionService courseSessionService,
                             EnrollmentService enrollmentService) {
        this.attendanceRepository = attendanceRepository;
        this.courseSessionService = courseSessionService;
        this.enrollmentService = enrollmentService;
    }

    public Attendance registerAttendance(Student student, CourseSession courseSession) {
        if (attendanceRepository.existsByStudentAndCourseSession(student, courseSession)) {
            throw new RuntimeException("Prisustvo je već evidentirano za ovu sesiju");
        }

        if (courseSession.getSessionEndTime() != null) {
            throw new RuntimeException("Nije moguće evidentirati prisustvo za zatvorene sesije");
        }

        Attendance attendance = new Attendance(student, courseSession, true);
        return attendanceRepository.save(attendance);
    }

    public List<Attendance> getAttendanceForSession(CourseSession courseSession) {
        return attendanceRepository.findByCourseSession(courseSession);
    }

    public Attendance updateAttendanceStatus(Long attendanceId, boolean present) {
        Optional<Attendance> attendanceOpt = attendanceRepository.findById(attendanceId);
        if (attendanceOpt.isEmpty()) {
            throw new RuntimeException("Zapis o prisustvu nije pronađen");
        }

        Attendance attendance = attendanceOpt.get();
        attendance.setPresent(present);

        return attendanceRepository.save(attendance);
    }

    public List<Attendance> getAttendanceForStudentInCourse(Student student, Course course) {
        List<Attendance> allStudentAttendance = attendanceRepository.findByStudent(student);

        return allStudentAttendance.stream()
                .filter(attendance -> attendance.getCourseSession().getCourse().equals(course))
                .toList();
    }

    public Optional<Attendance> findById(Long attendanceId) {
        return attendanceRepository.findById(attendanceId);
    }

    public void deleteByStudent(Student student) {
        attendanceRepository.deleteByStudent(student);
    }

    public List<StudentAttendanceReportDto> generateCourseReport(Course course) {
        List<CourseSession> totalSessions = courseSessionService.findByCourse(course);
        int totalSessionsCount = totalSessions.size();

        List<Student> enrolledStudents = enrollmentService.getEnrolledStudents(course);

        return enrolledStudents.stream().map(student -> {
            // Count how many times this student was marked 'present' in this course's sessions
            long attendedCount = attendanceRepository.findByStudent(student).stream()
                    .filter(a -> a.getCourseSession().getCourse().equals(course) && a.isPresent())
                    .count();

            double percentage = totalSessionsCount == 0 ? 0.0 :
                    ((double) attendedCount / totalSessionsCount) * 100;

            return new StudentAttendanceReportDto(
                    student.getUser().getFirstName(),
                    student.getUser().getLastName(),
                    student.getIndex(),
                    totalSessionsCount,
                    attendedCount,
                    Math.round(percentage * 100.0) / 100.0 // Round to 2 decimal places
            );
        }).collect(Collectors.toList());
    }
}