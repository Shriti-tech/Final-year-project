package com.smartcampus.controller;

import com.smartcampus.dto.file.StorageSummaryResponse;
import com.smartcampus.dto.file.StoredFileResponse;
import com.smartcampus.service.CurrentUserService;
import com.smartcampus.service.FileStorageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/files")
@PreAuthorize("hasRole('ADMIN')")
public class FileController {

    private final FileStorageService fileStorageService;
    private final CurrentUserService currentUserService;

    public FileController(FileStorageService fileStorageService,
                          CurrentUserService currentUserService) {
        this.fileStorageService = fileStorageService;
        this.currentUserService = currentUserService;
    }

    @PostMapping
    public ResponseEntity<StoredFileResponse> upload(@RequestParam("file") MultipartFile file,
                                                     @RequestParam(defaultValue = "GENERAL") String category) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fileStorageService.upload(file, category, currentUserService.getCurrentUserId()));
    }

    @GetMapping
    public ResponseEntity<List<StoredFileResponse>> findAll() {
        return ResponseEntity.ok(fileStorageService.findAll());
    }

    @GetMapping("/summary")
    public ResponseEntity<StorageSummaryResponse> summary() {
        return ResponseEntity.ok(fileStorageService.summary());
    }

    @DeleteMapping("/{fileId}")
    public ResponseEntity<Void> delete(@PathVariable Long fileId) {
        fileStorageService.delete(fileId);
        return ResponseEntity.noContent().build();
    }
}
