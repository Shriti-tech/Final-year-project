package com.smartcampus.dto.admin;

public record StudentPerformanceResponse(
        Long studentId,
        String studentName,
        String rollNumber,
        String departmentName,
        double averageScore,
        long assessments,
        double passRate
) {
}
