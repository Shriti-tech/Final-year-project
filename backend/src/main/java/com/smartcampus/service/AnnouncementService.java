package com.smartcampus.service;

import com.smartcampus.dto.announcement.AnnouncementRequest;
import com.smartcampus.dto.announcement.AnnouncementResponse;
import com.smartcampus.entity.Announcement;
import com.smartcampus.entity.AnnouncementAudience;
import com.smartcampus.entity.Notification;
import com.smartcampus.entity.RoleName;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserStatus;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.AnnouncementRepository;
import com.smartcampus.repository.NotificationRepository;
import com.smartcampus.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final CurrentUserService currentUserService;
    private final AuditLogService auditLogService;

    public AnnouncementService(AnnouncementRepository announcementRepository,
                               UserRepository userRepository,
                               NotificationRepository notificationRepository,
                               CurrentUserService currentUserService,
                               AuditLogService auditLogService) {
        this.announcementRepository = announcementRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.currentUserService = currentUserService;
        this.auditLogService = auditLogService;
    }

    public AnnouncementResponse create(AnnouncementRequest request) {
        User user = userRepository.findById(currentUserService.getCurrentUserId()).orElseThrow();
        Announcement announcement = new Announcement();
        announcement.setCreatedBy(user);
        announcement.setCreatedAt(LocalDateTime.now());
        populate(announcement, request);
        Announcement saved = announcementRepository.save(announcement);
        publishIfDue(saved);
        auditLogService.log("CREATED_ANNOUNCEMENT", "ANNOUNCEMENT", saved.getId(), saved.getTitle());
        return toResponse(saved);
    }

    public AnnouncementResponse update(Long id, AnnouncementRequest request) {
        Announcement announcement = getEntity(id);
        populate(announcement, request);
        Announcement saved = announcementRepository.save(announcement);
        publishIfDue(saved);
        auditLogService.log("UPDATED_ANNOUNCEMENT", "ANNOUNCEMENT", saved.getId(), saved.getTitle());
        return toResponse(saved);
    }

    public void delete(Long id) {
        Announcement announcement = getEntity(id);
        notificationRepository.deleteByAnnouncement_Id(id);
        announcementRepository.delete(announcement);
        auditLogService.log("DELETED_ANNOUNCEMENT", "ANNOUNCEMENT", id, announcement.getTitle());
    }

    public List<AnnouncementResponse> findAll() {
        publishDueAnnouncements();
        return announcementRepository.findAll().stream().map(this::toResponse).toList();
    }

    public List<AnnouncementResponse> findForCurrentUser() {
        publishDueAnnouncements();
        RoleName role = RoleName.valueOf(currentUserService.getCurrentRole());
        List<AnnouncementAudience> audiences = role == RoleName.STUDENT
                ? List.of(AnnouncementAudience.ALL, AnnouncementAudience.STUDENT)
                : role == RoleName.FACULTY
                ? List.of(AnnouncementAudience.ALL, AnnouncementAudience.FACULTY)
                : List.of(AnnouncementAudience.ALL, AnnouncementAudience.STUDENT, AnnouncementAudience.FACULTY);
        return announcementRepository.findByAudienceInOrderByCreatedAtDesc(audiences).stream()
                .filter(item -> item.getPublishedAt() != null)
                .map(this::toResponse)
                .toList();
    }

    public void publishDueAnnouncements() {
        announcementRepository.findByPublishedAtIsNullAndScheduledForLessThanEqual(LocalDateTime.now())
                .forEach(this::publishNow);
    }

    private void populate(Announcement announcement, AnnouncementRequest request) {
        announcement.setTitle(request.title().trim());
        announcement.setMessage(request.message().trim());
        announcement.setAudience(request.audience());
        announcement.setScheduledFor(request.scheduledFor());
        if (request.scheduledFor() != null && request.scheduledFor().isAfter(LocalDateTime.now())) {
            announcement.setPublishedAt(null);
        }
    }

    private void publishIfDue(Announcement announcement) {
        if (announcement.getScheduledFor() == null || !announcement.getScheduledFor().isAfter(LocalDateTime.now())) {
            publishNow(announcement);
        }
    }

    private void publishNow(Announcement announcement) {
        if (announcement.getPublishedAt() == null) {
            announcement.setPublishedAt(LocalDateTime.now());
            announcementRepository.save(announcement);
            createNotifications(announcement);
        }
    }

    private void createNotifications(Announcement announcement) {
        List<User> recipients = switch (announcement.getAudience()) {
            case ALL -> userRepository.findAll().stream().filter(user -> user.getStatus() == UserStatus.APPROVED && user.isEnabled()).toList();
            case STUDENT -> userRepository.findByRole_NameAndStatus(RoleName.STUDENT, UserStatus.APPROVED).stream().filter(User::isEnabled).toList();
            case FACULTY -> userRepository.findByRole_NameAndStatus(RoleName.FACULTY, UserStatus.APPROVED).stream().filter(User::isEnabled).toList();
        };

        List<Notification> notifications = recipients.stream().map(user -> {
            Notification notification = new Notification();
            notification.setUser(user);
            notification.setAnnouncement(announcement);
            notification.setReadFlag(false);
            notification.setCreatedAt(announcement.getPublishedAt());
            return notification;
        }).toList();

        notificationRepository.saveAll(notifications);
    }

    private Announcement getEntity(Long id) {
        return announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found"));
    }

    private AnnouncementResponse toResponse(Announcement announcement) {
        return new AnnouncementResponse(
                announcement.getId(),
                announcement.getTitle(),
                announcement.getMessage(),
                announcement.getAudience(),
                announcement.getCreatedBy().getName(),
                announcement.getCreatedAt(),
                announcement.getScheduledFor(),
                announcement.getPublishedAt(),
                announcement.getPublishedAt() != null
        );
    }
}
