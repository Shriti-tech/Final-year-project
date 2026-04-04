package com.smartcampus.dto.admin;

public record SubjectInsightResponse(
        Long courseId,
        String courseCode,
        String courseTitle,
        double averageScore,
        double passRate,
        long studentCount
) {
}
