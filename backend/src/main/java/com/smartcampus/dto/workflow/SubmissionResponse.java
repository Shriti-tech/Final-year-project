package com.smartcampus.dto.workflow;

import com.smartcampus.entity.SubmissionStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record SubmissionResponse(
        Long id,
        Long studentId,
        String studentName,
        String rollNumber,
        Long examId,
        String examName,
        LocalDate examDate,
        Long courseId,
        String courseCode,
        String courseTitle,
        Long facultyId,
        String facultyName,
        String originalFileName,
        SubmissionStatus status,
        LocalDateTime submittedAt,
        LocalDateTime evaluatedAt,
        Double score,
        Double maxScore,
        String grade,
        Long questionPaperId,
        String questionPaperOriginalName,
        boolean questionPaperVisible
) {
}
