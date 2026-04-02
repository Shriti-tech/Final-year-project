package com.smartcampus.dto.notification;

import java.util.List;

public record NotificationSummaryResponse(
        long unreadCount,
        List<NotificationResponse> notifications
) {
}
