package com.smartcampus.dto.file;

public record StorageSummaryResponse(
        long totalFiles,
        long totalStorageBytes,
        long pdfFiles
) {
}
