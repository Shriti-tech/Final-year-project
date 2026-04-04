package com.smartcampus.dto.settings;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SystemSettingRequest(
        @NotBlank @Size(max = 180) String systemName,
        @Size(max = 600) String logoUrl,
        @NotNull @DecimalMin(value = "0.0") Double passingMarks,
        @NotBlank @Size(max = 1000) String allowedFileTypes,
        @Size(max = 2000) String examRules
) {
}
