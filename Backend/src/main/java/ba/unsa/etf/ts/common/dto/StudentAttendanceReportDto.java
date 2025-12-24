package ba.unsa.etf.ts.common.dto;

public record StudentAttendanceReportDto(
        String firstName,
        String lastName,
        String studentIndex,
        long totalSessions,
        long attendedSessions,
        double attendancePercentage
) {}
