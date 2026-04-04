package com.smartcampus.dto.announcement;

import com.smartcampus.entity.AnnouncementAudience;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record AnnouncementRequest(
        @NotBlank @Size(max = 180) String title,
        @NotBlank @Size(max = 2000) String message,
        @NotNull AnnouncementAudience audience,
        LocalDateTime scheduledFor
) {
}
