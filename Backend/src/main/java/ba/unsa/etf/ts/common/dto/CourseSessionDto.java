package ba.unsa.etf.ts.common.dto;

import ba.unsa.etf.ts.course.models.CourseSession;

import java.time.LocalDateTime;

public record CourseSessionDto(
    Long id,
    CourseDto course,
    LocalDateTime sessionStartTime,
    LocalDateTime sessionEndTime,
    String sessionCode
) {
    public static CourseSessionDto fromCourseSession(CourseSession courseSession) {
        return new CourseSessionDto(
            courseSession.getId(),
            CourseDto.fromCourse(courseSession.getCourse()),
            courseSession.getSessionStartTime(),
            courseSession.getSessionEndTime(),
            courseSession.getSessionCode()
        );
    }
}