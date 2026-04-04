package com.smartcampus.controller;

import com.smartcampus.dto.settings.SystemSettingRequest;
import com.smartcampus.dto.settings.SystemSettingResponse;
import com.smartcampus.service.SystemSettingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SystemSettingService systemSettingService;

    public SettingsController(SystemSettingService systemSettingService) {
        this.systemSettingService = systemSettingService;
    }

    @GetMapping
    public ResponseEntity<SystemSettingResponse> getSettings() {
        return ResponseEntity.ok(systemSettingService.getSettings());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping
    public ResponseEntity<SystemSettingResponse> update(@Valid @RequestBody SystemSettingRequest request) {
        return ResponseEntity.ok(systemSettingService.update(request));
    }
}
