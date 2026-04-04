package com.smartcampus.service;

import com.smartcampus.dto.notification.NotificationResponse;
import com.smartcampus.dto.notification.NotificationSummaryResponse;
import com.smartcampus.entity.Notification;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final CurrentUserService currentUserService;
    private final AnnouncementService announcementService;

    public NotificationService(NotificationRepository notificationRepository,
                               CurrentUserService currentUserService,
                               AnnouncementService announcementService) {
        this.notificationRepository = notificationRepository;
        this.currentUserService = currentUserService;
        this.announcementService = announcementService;
    }

    public NotificationSummaryResponse getCurrentUserNotifications() {
        announcementService.publishDueAnnouncements();
        Long userId = currentUserService.getCurrentUserId();
        long unreadCount = notificationRepository.countByUser_IdAndReadFlagFalse(userId);
        List<NotificationResponse> notifications = notificationRepository.findByUser_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
        return new NotificationSummaryResponse(unreadCount, notifications);
    }

    public NotificationResponse markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!notification.getUser().getId().equals(currentUserService.getCurrentUserId())) {
            throw new ResourceNotFoundException("Notification not found");
        }
        notification.setReadFlag(true);
        return toResponse(notificationRepository.save(notification));
    }

    private NotificationResponse toResponse(Notification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getAnnouncement().getId(),
                notification.getAnnouncement().getTitle(),
                notification.getAnnouncement().getMessage(),
                notification.getAnnouncement().getAudience().name(),
                notification.getAnnouncement().getCreatedBy().getName(),
                notification.getCreatedAt(),
                notification.isReadFlag()
        );
    }
}
