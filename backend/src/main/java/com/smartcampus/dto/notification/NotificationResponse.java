package com.smartcampus.dto.notification;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        Long announcementId,
        String title,
        String message,
        String audience,
        String createdBy,
        LocalDateTime createdAt,
        boolean read
) {
}
