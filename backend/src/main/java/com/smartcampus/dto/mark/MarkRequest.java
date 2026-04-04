package com.smartcampus.dto.mark;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MarkRequest(
        @NotNull Long studentId,
        @NotNull Long courseId,
        Long examId,
        @NotBlank @Size(max = 80) String assessmentName,
        @NotNull @DecimalMin("0.0") Double score,
        @NotNull @DecimalMin("1.0") Double maxScore,
        @NotBlank @Size(max = 5) String grade
) {
}
