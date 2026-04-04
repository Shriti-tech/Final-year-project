package com.smartcampus.service;

import com.smartcampus.dto.settings.SystemSettingRequest;
import com.smartcampus.dto.settings.SystemSettingResponse;
import com.smartcampus.entity.SystemSetting;
import com.smartcampus.repository.SystemSettingRepository;
import org.springframework.stereotype.Service;

@Service
public class SystemSettingService {

    private final SystemSettingRepository systemSettingRepository;
    private final AuditLogService auditLogService;

    public SystemSettingService(SystemSettingRepository systemSettingRepository,
                                AuditLogService auditLogService) {
        this.systemSettingRepository = systemSettingRepository;
        this.auditLogService = auditLogService;
    }

    public SystemSettingResponse getSettings() {
        return toResponse(getEntity());
    }

    public SystemSetting getEntity() {
        return systemSettingRepository.findById(1L).orElseGet(() -> systemSettingRepository.save(new SystemSetting()));
    }

    public SystemSettingResponse update(SystemSettingRequest request) {
        SystemSetting setting = getEntity();
        setting.setSystemName(request.systemName().trim());
        setting.setLogoUrl(request.logoUrl() == null ? null : request.logoUrl().trim());
        setting.setPassingMarks(request.passingMarks());
        setting.setAllowedFileTypes(request.allowedFileTypes().trim());
        setting.setExamRules(request.examRules() == null ? null : request.examRules().trim());
        SystemSetting saved = systemSettingRepository.save(setting);
        auditLogService.log("UPDATED_SYSTEM_SETTINGS", "SYSTEM_SETTING", saved.getId(), "Updated core system configuration");
        return toResponse(saved);
    }

    private SystemSettingResponse toResponse(SystemSetting setting) {
        return new SystemSettingResponse(
                setting.getId(),
                setting.getSystemName(),
                setting.getLogoUrl(),
                setting.getPassingMarks(),
                setting.getAllowedFileTypes(),
                setting.getExamRules()
        );
    }
}
