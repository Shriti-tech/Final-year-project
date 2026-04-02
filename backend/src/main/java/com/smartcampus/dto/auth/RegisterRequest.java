package com.smartcampus.dto.auth;

import com.smartcampus.entity.RoleName;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6, max = 100) String password,
        @NotNull RoleName role,
        Long departmentId,
        String rollNumber,
        Integer batchYear,
        String employeeCode,
        String designation
) {
    public boolean isStudent() {
        return role == RoleName.STUDENT;
    }

    public boolean isFaculty() {
        return role == RoleName.FACULTY;
    }

    public boolean isAdmin() {
        return role == RoleName.ADMIN;
    }
}
