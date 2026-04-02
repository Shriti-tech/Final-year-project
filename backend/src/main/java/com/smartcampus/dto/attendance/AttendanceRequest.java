package com.smartcampus.dto.attendance;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record AttendanceRequest(
        @NotNull Long studentId,
        @NotNull Long courseId,
        @NotNull LocalDate attendanceDate,
        @NotNull Boolean present
) {
}
