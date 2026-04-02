package com.smartcampus.dto.faculty;

public record FacultyResponse(
        Long id,
        Long userId,
        String name,
        String email,
        String employeeCode,
        String designation,
        Long departmentId,
        String departmentName
) {
}
