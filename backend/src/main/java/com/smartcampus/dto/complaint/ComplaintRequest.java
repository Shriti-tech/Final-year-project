package com.smartcampus.dto.complaint;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ComplaintRequest(
        @NotBlank @Size(max = 180) String subject,
        @NotBlank @Size(max = 2000) String message
) {
}
