package com.smartcampus.service;

import com.smartcampus.dto.admin.UserManagementRequest;
import com.smartcampus.dto.user.UserResponse;
import com.smartcampus.entity.RoleName;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserStatus;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public UserService(UserRepository userRepository,
                       AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    public List<UserResponse> findAll(String role, String status, Boolean enabled) {
        return userRepository.findAll().stream()
                .filter(user -> role == null || user.getRole().getName().name().equalsIgnoreCase(role))
                .filter(user -> status == null || user.getStatus().name().equalsIgnoreCase(status))
                .filter(user -> enabled == null || user.isEnabled() == enabled)
                .map(this::toResponse)
                .toList();
    }

    public List<UserResponse> findAll() {
        return findAll(null, null, null);
    }

    public List<UserResponse> findPending() {
        return userRepository.findByStatus(UserStatus.PENDING).stream().map(this::toResponse).toList();
    }

    public UserResponse updateStatus(Long userId, UserStatus status) {
        User user = getEntity(userId);
        user.setStatus(status);
        User saved = userRepository.save(user);
        auditLogService.log("UPDATED_USER_STATUS", "USER", saved.getId(), status.name());
        return toResponse(saved);
    }

    public UserResponse updateUser(Long userId, UserManagementRequest request) {
        User user = getEntity(userId);
        if (!user.getEmail().equalsIgnoreCase(request.email()) && userRepository.existsByEmail(request.email())) {
            throw new BadRequestException("Email already exists");
        }
        user.setName(request.name().trim());
        user.setEmail(request.email().trim());
        user.setStatus(request.status());
        user.setEnabled(request.enabled());
        User saved = userRepository.save(user);
        auditLogService.log("UPDATED_USER", "USER", saved.getId(), saved.getEmail());
        return toResponse(saved);
    }

    public UserResponse toggleEnabled(Long userId, boolean enabled) {
        User user = getEntity(userId);
        user.setEnabled(enabled);
        User saved = userRepository.save(user);
        auditLogService.log(enabled ? "ENABLED_USER" : "DISABLED_USER", "USER", saved.getId(), saved.getEmail());
        return toResponse(saved);
    }

    public void deleteUser(Long userId) {
        User user = getEntity(userId);
        auditLogService.log("DELETED_USER", "USER", user.getId(), user.getEmail());
        userRepository.delete(user);
    }

    public List<String> permissionsByRole(String role) {
        RoleName roleName = RoleName.valueOf(role.toUpperCase());
        return switch (roleName) {
            case ADMIN -> List.of("CREATE_EXAMS", "MANAGE_USERS", "MANAGE_ANNOUNCEMENTS", "VIEW_REPORTS", "MANAGE_SETTINGS", "VIEW_AUDIT_LOGS");
            case FACULTY -> List.of("UPLOAD_MARKS", "MARK_ATTENDANCE", "MANAGE_ANNOUNCEMENTS");
            case STUDENT -> List.of("VIEW_MARKS", "VIEW_ATTENDANCE", "SUBMIT_COMPLAINTS", "USE_CHATBOT");
        };
    }

    private User getEntity(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().getName().name(),
                user.getStatus().name(),
                user.isEnabled()
        );
    }
}
