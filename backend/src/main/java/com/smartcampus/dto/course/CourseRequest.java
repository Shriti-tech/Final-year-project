package com.smartcampus.dto.course;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CourseRequest(
        @NotBlank @Size(max = 30) String courseCode,
        @NotBlank @Size(max = 150) String title,
        @NotNull @Min(1) Integer credits,
        @NotNull Long departmentId,
        Long facultyId
) {
}
