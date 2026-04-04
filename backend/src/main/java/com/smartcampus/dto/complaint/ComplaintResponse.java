package com.smartcampus.dto.complaint;

import com.smartcampus.entity.ComplaintStatus;

import java.time.LocalDateTime;

public record ComplaintResponse(
        Long id,
        Long studentId,
        String studentName,
        String rollNumber,
        String departmentName,
        String subject,
        String message,
        String adminResponse,
        ComplaintStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
