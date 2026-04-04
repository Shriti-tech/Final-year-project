package com.smartcampus.dto.file;

import java.time.LocalDateTime;

public record StoredFileResponse(
        Long id,
        String originalName,
        String contentType,
        long sizeBytes,
        String category,
        String uploadedBy,
        LocalDateTime uploadedAt
) {
}
