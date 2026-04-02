package com.smartcampus.service;

import com.smartcampus.dto.announcement.AnnouncementRequest;
import com.smartcampus.dto.announcement.AnnouncementResponse;
import com.smartcampus.entity.Announcement;
import com.smartcampus.entity.AnnouncementAudience;
import com.smartcampus.entity.Notification;
import com.smartcampus.entity.RoleName;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserStatus;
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

    public AnnouncementService(AnnouncementRepository announcementRepository,
                               UserRepository userRepository,
                               NotificationRepository notificationRepository,
                               CurrentUserService currentUserService) {
        this.announcementRepository = announcementRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.currentUserService = currentUserService;
    }

    public AnnouncementResponse create(AnnouncementRequest request) {
        User user = userRepository.findById(currentUserService.getCurrentUserId()).orElseThrow();
        Announcement announcement = new Announcement();
        announcement.setTitle(request.title());
        announcement.setMessage(request.message());
        announcement.setAudience(request.audience());
        announcement.setCreatedAt(LocalDateTime.now());
        announcement.setCreatedBy(user);
        Announcement saved = announcementRepository.save(announcement);
        createNotifications(saved);
        return toResponse(saved);
    }

    public List<AnnouncementResponse> findAll() {
        return announcementRepository.findAll().stream().map(this::toResponse).toList();
    }

    public List<AnnouncementResponse> findForCurrentUser() {
        RoleName role = RoleName.valueOf(currentUserService.getCurrentRole());
        List<AnnouncementAudience> audiences = role == RoleName.STUDENT
                ? List.of(AnnouncementAudience.ALL, AnnouncementAudience.STUDENT)
                : role == RoleName.FACULTY
                ? List.of(AnnouncementAudience.ALL, AnnouncementAudience.FACULTY)
                : List.of(AnnouncementAudience.ALL, AnnouncementAudience.STUDENT, AnnouncementAudience.FACULTY);
        return announcementRepository.findByAudienceInOrderByCreatedAtDesc(audiences).stream().map(this::toResponse).toList();
    }

    private void createNotifications(Announcement announcement) {
        List<User> recipients = switch (announcement.getAudience()) {
            case ALL -> userRepository.findAll().stream().filter(user -> user.getStatus() == UserStatus.APPROVED).toList();
            case STUDENT -> userRepository.findByRole_NameAndStatus(RoleName.STUDENT, UserStatus.APPROVED);
            case FACULTY -> userRepository.findByRole_NameAndStatus(RoleName.FACULTY, UserStatus.APPROVED);
        };

        List<Notification> notifications = recipients.stream().map(user -> {
            Notification notification = new Notification();
            notification.setUser(user);
            notification.setAnnouncement(announcement);
            notification.setReadFlag(false);
            notification.setCreatedAt(announcement.getCreatedAt());
            return notification;
        }).toList();

        notificationRepository.saveAll(notifications);
    }

    private AnnouncementResponse toResponse(Announcement announcement) {
        return new AnnouncementResponse(
                announcement.getId(),
                announcement.getTitle(),
                announcement.getMessage(),
                announcement.getAudience(),
                announcement.getCreatedBy().getName(),
                announcement.getCreatedAt()
        );
    }
}
