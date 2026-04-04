package com.smartcampus.controller;

import com.smartcampus.dto.admin.AdminAnalyticsResponse;
import com.smartcampus.dto.admin.ExamMonitorResponse;
import com.smartcampus.dto.admin.UserManagementRequest;
import com.smartcampus.dto.audit.AuditLogResponse;
import com.smartcampus.dto.user.DashboardStatsResponse;
import com.smartcampus.dto.user.UserResponse;
import com.smartcampus.entity.UserStatus;
import com.smartcampus.service.AuditQueryService;
import com.smartcampus.service.DashboardService;
import com.smartcampus.service.ExamService;
import com.smartcampus.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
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
    private final ExamService examService;
    private final AuditQueryService auditQueryService;

    public AdminController(DashboardService dashboardService,
                           UserService userService,
                           ExamService examService,
                           AuditQueryService auditQueryService) {
        this.dashboardService = dashboardService;
        this.userService = userService;
        this.examService = examService;
        this.auditQueryService = auditQueryService;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> stats() {
        return ResponseEntity.ok(dashboardService.getAdminStats());
    }

    @GetMapping("/analytics")
    public ResponseEntity<AdminAnalyticsResponse> analytics() {
        return ResponseEntity.ok(dashboardService.getAdminAnalytics());
    }

    @GetMapping("/reports/students/export")
    public ResponseEntity<String> exportStudentsReport() {
        AdminAnalyticsResponse analytics = dashboardService.getAdminAnalytics();
        StringBuilder builder = new StringBuilder("Student Name,Roll Number,Department,Average Score,Assessments,Pass Rate\n");
        analytics.topPerformers().forEach(item -> builder.append(String.format("%s,%s,%s,%.1f,%d,%.1f%%\n",
                item.studentName(), item.rollNumber(), item.departmentName(), item.averageScore(), item.assessments(), item.passRate())));
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=student-performance-report.csv")
                .contentType(MediaType.TEXT_PLAIN)
                .body(builder.toString());
    }

    @GetMapping("/reports/subjects/export")
    public ResponseEntity<String> exportSubjectsReport() {
        AdminAnalyticsResponse analytics = dashboardService.getAdminAnalytics();
        StringBuilder builder = new StringBuilder("Course Code,Course Title,Average Score,Pass Rate,Students\n");
        analytics.subjectInsights().forEach(item -> builder.append(String.format("%s,%s,%.1f,%.1f%%,%d\n",
                item.courseCode(), item.courseTitle(), item.averageScore(), item.passRate(), item.studentCount())));
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=subject-insights-report.csv")
                .contentType(MediaType.TEXT_PLAIN)
                .body(builder.toString());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> users(@RequestParam(required = false) String role,
                                                    @RequestParam(required = false) String status,
                                                    @RequestParam(required = false) Boolean enabled) {
        return ResponseEntity.ok(userService.findAll(role, status, enabled));
    }

    @GetMapping("/users/pending")
    public ResponseEntity<List<UserResponse>> pendingUsers() {
        return ResponseEntity.ok(userService.findPending());
    }

    @PutMapping("/users/{userId}/status")
    public ResponseEntity<UserResponse> updateUserStatus(@PathVariable Long userId, @RequestParam UserStatus status) {
        return ResponseEntity.ok(userService.updateStatus(userId, status));
    }

    @PutMapping("/users/{userId}")
    public ResponseEntity<UserResponse> updateUser(@PathVariable Long userId, @Valid @RequestBody UserManagementRequest request) {
        return ResponseEntity.ok(userService.updateUser(userId, request));
    }

    @PutMapping("/users/{userId}/enabled")
    public ResponseEntity<UserResponse> toggleUser(@PathVariable Long userId, @RequestParam boolean enabled) {
        return ResponseEntity.ok(userService.toggleEnabled(userId, enabled));
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long userId) {
        userService.deleteUser(userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/permissions/{role}")
    public ResponseEntity<List<String>> permissions(@PathVariable String role) {
        return ResponseEntity.ok(userService.permissionsByRole(role));
    }

    @GetMapping("/exams/monitoring")
    public ResponseEntity<List<ExamMonitorResponse>> examMonitoring() {
        return ResponseEntity.ok(examService.monitoringView());
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<List<AuditLogResponse>> auditLogs() {
        return ResponseEntity.ok(auditQueryService.recentLogs());
    }
}
