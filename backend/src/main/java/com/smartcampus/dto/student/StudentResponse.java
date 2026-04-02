package com.smartcampus.dto.student;

public record StudentResponse(
        Long id,
        Long userId,
        String name,
        String email,
        String rollNumber,
        Integer batchYear,
        Long departmentId,
        String departmentName
) {
}
