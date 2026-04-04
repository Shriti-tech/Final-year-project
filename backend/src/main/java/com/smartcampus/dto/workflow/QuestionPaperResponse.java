package com.smartcampus.dto.workflow;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record QuestionPaperResponse(
        Long id,
        Long examId,
        String examName,
        LocalDate examDate,
        Long courseId,
        String courseCode,
        String courseTitle,
        Long facultyId,
        String facultyName,
        String questionPaperOriginalName,
        String answerKeyOriginalName,
        boolean visibleToStudents,
        LocalDateTime uploadedAt
) {
}
