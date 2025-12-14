package ba.unsa.etf.ts.common.dto;

import ba.unsa.etf.ts.course.models.Attendance;

public record AttendanceDto(
    Long id,
    UserDto student,
    CourseSessionDto courseSession,
    boolean present
) {
    public static AttendanceDto fromAttendance(Attendance attendance) {
        return new AttendanceDto(
            attendance.getId(),
            UserDto.fromUser(attendance.getStudent().getUser()),
            CourseSessionDto.fromCourseSession(attendance.getCourseSession()),
            attendance.isPresent()
        );
    }
}