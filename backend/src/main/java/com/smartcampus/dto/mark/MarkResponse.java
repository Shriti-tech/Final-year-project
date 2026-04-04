package com.smartcampus.dto.mark;

public record MarkResponse(
        Long id,
        Long studentId,
        String studentName,
        Long courseId,
        String courseCode,
        String courseTitle,
        Long examId,
        String examName,
        String assessmentName,
        Double score,
        Double maxScore,
        String grade
) {
}
