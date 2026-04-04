package com.smartcampus.dto.exam;

import com.smartcampus.entity.ExamStatus;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ExamRequest(
        @NotNull(message = "Department is required")
        Long departmentId,
        @NotBlank(message = "Exam name is required")
        @Size(max = 120, message = "Exam name must not exceed 120 characters")
        String examName,
        @NotNull(message = "Exam date is required")
        @FutureOrPresent(message = "Exam date must be today or later")
        LocalDate examDate,
        @NotNull(message = "Status is required")
        ExamStatus status
) {
}
