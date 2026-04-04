package com.smartcampus.service;

import com.smartcampus.entity.AuditLog;
import com.smartcampus.entity.User;
import com.smartcampus.repository.AuditLogRepository;
import com.smartcampus.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;

    public AuditLogService(AuditLogRepository auditLogRepository,
                           UserRepository userRepository,
                           CurrentUserService currentUserService) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
        this.currentUserService = currentUserService;
    }

    public void log(String action, String targetType, Long targetId, String details) {
        AuditLog log = new AuditLog();
        try {
            User user = userRepository.findById(currentUserService.getCurrentUserId()).orElse(null);
            log.setUser(user);
        } catch (Exception ignored) {
            log.setUser(null);
        }
        log.setAction(action);
        log.setTargetType(targetType);
        log.setTargetId(targetId);
        log.setDetails(details);
        log.setCreatedAt(LocalDateTime.now());
        auditLogRepository.save(log);
    }
}
