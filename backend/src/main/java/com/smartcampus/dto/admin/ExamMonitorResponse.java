package com.smartcampus.dto.admin;

import com.smartcampus.entity.ExamStatus;

import java.time.LocalDate;

public record ExamMonitorResponse(
        Long id,
        String examName,
        Long departmentId,
        String departmentName,
        LocalDate examDate,
        ExamStatus status,
        long questionPaperCount,
        long submissionCount,
        long evaluatedCount,
        long pendingEvaluationCount
) {
}
