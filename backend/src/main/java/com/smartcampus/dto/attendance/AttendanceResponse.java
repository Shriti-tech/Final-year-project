package com.smartcampus.dto.attendance;

import java.time.LocalDate;

public record AttendanceResponse(
        Long id,
        Long studentId,
        String studentName,
        Long courseId,
        String courseCode,
        String courseTitle,
        LocalDate attendanceDate,
        Boolean present
) {
}
