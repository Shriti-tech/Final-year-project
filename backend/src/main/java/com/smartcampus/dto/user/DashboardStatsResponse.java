package com.smartcampus.dto.user;

public record DashboardStatsResponse(
        long totalUsers,
        long totalStudents,
        long totalFaculty,
        long totalDepartments,
        long totalCourses,
        long totalAnnouncements,
        long pendingApprovals,
        long totalExams,
        long passCount,
        long failCount,
        long openComplaints,
        long unreadNotifications,
        long totalStorageBytes
) {
}
