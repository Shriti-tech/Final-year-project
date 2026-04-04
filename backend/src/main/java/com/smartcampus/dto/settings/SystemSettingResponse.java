package com.smartcampus.dto.settings;

public record SystemSettingResponse(
        Long id,
        String systemName,
        String logoUrl,
        Double passingMarks,
        String allowedFileTypes,
        String examRules
) {
}
