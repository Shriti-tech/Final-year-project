package com.smartcampus.dto.schedule;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record ScheduleResponse(
        Long id,
        Long courseId,
        String courseCode,
        String courseTitle,
        Long facultyId,
        String facultyName,
        DayOfWeek dayOfWeek,
        LocalTime startTime,
        LocalTime endTime,
        String roomNumber
) {
}
