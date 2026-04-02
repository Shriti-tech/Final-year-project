package com.smartcampus.dto.faculty;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record FacultyRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email String email,
        String password,
        @NotBlank @Size(max = 30) String employeeCode,
        @NotBlank @Size(max = 80) String designation,
        @NotNull Long departmentId
) {
}
