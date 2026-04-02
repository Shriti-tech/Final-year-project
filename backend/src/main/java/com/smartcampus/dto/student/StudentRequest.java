package com.smartcampus.dto.student;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StudentRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email String email,
        String password,
        @NotBlank @Size(max = 30) String rollNumber,
        @NotNull Long departmentId,
        @NotNull @Min(2020) @Max(2100) Integer batchYear
) {
}
