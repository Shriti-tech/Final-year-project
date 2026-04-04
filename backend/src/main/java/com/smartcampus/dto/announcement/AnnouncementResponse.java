package com.smartcampus.dto.announcement;

import com.smartcampus.entity.AnnouncementAudience;

import java.time.LocalDateTime;

public record AnnouncementResponse(
        Long id,
        String title,
        String message,
        AnnouncementAudience audience,
        String createdBy,
        LocalDateTime createdAt,
        LocalDateTime scheduledFor,
        LocalDateTime publishedAt,
        boolean published
) {
}
