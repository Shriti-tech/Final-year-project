package com.smartcampus.dto.course;

public record CourseResponse(
        Long id,
        String courseCode,
        String title,
        Integer credits,
        Long departmentId,
        String departmentName,
        Long facultyId,
        String facultyName
) {
}
