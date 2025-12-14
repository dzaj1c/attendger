package ba.unsa.etf.ts.course.services;

import ba.unsa.etf.ts.course.models.Attendance;
import ba.unsa.etf.ts.course.models.Course;
import ba.unsa.etf.ts.course.models.CourseSession;
import ba.unsa.etf.ts.course.repository.AttendanceRepository;
import ba.unsa.etf.ts.student.models.Student;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;

    public AttendanceService(AttendanceRepository attendanceRepository) {
        this.attendanceRepository = attendanceRepository;
    }

    public Attendance registerAttendance(Student student, CourseSession courseSession) {
        if (attendanceRepository.existsByStudentAndCourseSession(student, courseSession)) {
            throw new RuntimeException("Attendance already registered for this session");
        }

        if (courseSession.getSessionEndTime() != null) {
            throw new RuntimeException("Cannot register attendance for closed sessions");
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
            throw new RuntimeException("Attendance record not found");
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
}