package ba.unsa.etf.ts.common.dto;

import ba.unsa.etf.ts.course.models.Course;

public record CourseDto(
    Long id,
    String name,
    String code,
    UserDto professor
) {
    public static CourseDto fromCourse(Course course) {
        return new CourseDto(
            course.getId(),
            course.getName(),
            course.getCode(),
            UserDto.fromUser(course.getProfessor().getUser())
        );
    }
}