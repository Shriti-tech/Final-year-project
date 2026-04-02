package com.smartcampus.controller;

import com.smartcampus.dto.user.DashboardStatsResponse;
import com.smartcampus.dto.user.UserResponse;
import com.smartcampus.entity.UserStatus;
import com.smartcampus.service.DashboardService;
import com.smartcampus.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final DashboardService dashboardService;
    private final UserService userService;

    public AdminController(DashboardService dashboardService, UserService userService) {
        this.dashboardService = dashboardService;
        this.userService = userService;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> stats() {
        return ResponseEntity.ok(dashboardService.getAdminStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> users() {
        return ResponseEntity.ok(userService.findAll());
    }

    @GetMapping("/users/pending")
    public ResponseEntity<List<UserResponse>> pendingUsers() {
        return ResponseEntity.ok(userService.findPending());
    }

    @PutMapping("/users/{userId}/status")
    public ResponseEntity<UserResponse> updateUserStatus(@PathVariable Long userId, @RequestParam UserStatus status) {
        return ResponseEntity.ok(userService.updateStatus(userId, status));
    }
}
