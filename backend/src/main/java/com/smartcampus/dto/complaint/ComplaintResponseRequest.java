package com.smartcampus.dto.complaint;

import com.smartcampus.entity.ComplaintStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ComplaintResponseRequest(
        @NotNull ComplaintStatus status,
        @Size(max = 2000) String adminResponse
) {
}
