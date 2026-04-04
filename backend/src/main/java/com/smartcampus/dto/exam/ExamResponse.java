package com.smartcampus.dto.exam;

import com.smartcampus.entity.ExamStatus;

import java.time.LocalDate;

public record ExamResponse(
        Long id,
        Long departmentId,
        String departmentName,
        String examName,
        LocalDate examDate,
        ExamStatus status
) {
}
