package com.smartcampus.service;

import com.smartcampus.dto.file.StorageSummaryResponse;
import com.smartcampus.dto.file.StoredFileResponse;
import com.smartcampus.entity.StoredFile;
import com.smartcampus.entity.User;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.ResourceNotFoundException;
import com.smartcampus.repository.StoredFileRepository;
import com.smartcampus.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class FileStorageService {

    private final StoredFileRepository storedFileRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final Path storageRoot;

    public FileStorageService(StoredFileRepository storedFileRepository,
                              UserRepository userRepository,
                              AuditLogService auditLogService,
                              @Value("${app.storage.upload-dir:uploads}") String uploadDir) {
        this.storedFileRepository = storedFileRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
        this.storageRoot = Paths.get(uploadDir, "admin-files").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.storageRoot);
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to initialize file storage", exception);
        }
    }

    public StoredFileResponse upload(MultipartFile file, String category, Long userId) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please choose a file to upload");
        }
        if (!"application/pdf".equalsIgnoreCase(file.getContentType())) {
            throw new BadRequestException("Only PDF files are allowed");
        }

        String storedName = UUID.randomUUID() + "-" + file.getOriginalFilename();
        Path targetPath = storageRoot.resolve(storedName);
        try {
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException exception) {
            throw new BadRequestException("Unable to store uploaded file");
        }

        User user = userRepository.findById(userId).orElse(null);
        StoredFile storedFile = new StoredFile();
        storedFile.setOriginalName(file.getOriginalFilename());
        storedFile.setStoredName(storedName);
        storedFile.setContentType(file.getContentType());
        storedFile.setSizeBytes(file.getSize());
        storedFile.setCategory(category == null || category.isBlank() ? "GENERAL" : category.trim().toUpperCase());
        storedFile.setFilePath(targetPath.toString());
        storedFile.setUploadedBy(user);
        storedFile.setUploadedAt(LocalDateTime.now());
        StoredFile saved = storedFileRepository.save(storedFile);
        auditLogService.log("UPLOADED_FILE", "FILE", saved.getId(), saved.getOriginalName());
        return toResponse(saved);
    }

    public List<StoredFileResponse> findAll() {
        return storedFileRepository.findAllByOrderByUploadedAtDesc().stream().map(this::toResponse).toList();
    }

    public StorageSummaryResponse summary() {
        List<StoredFile> files = storedFileRepository.findAll();
        long totalBytes = files.stream().mapToLong(StoredFile::getSizeBytes).sum();
        long pdfFiles = files.stream().filter(file -> "application/pdf".equalsIgnoreCase(file.getContentType())).count();
        return new StorageSummaryResponse(files.size(), totalBytes, pdfFiles);
    }

    public void delete(Long fileId) {
        StoredFile storedFile = storedFileRepository.findById(fileId)
                .orElseThrow(() -> new ResourceNotFoundException("File not found"));
        try {
            Files.deleteIfExists(Path.of(storedFile.getFilePath()));
        } catch (IOException exception) {
            throw new BadRequestException("Unable to delete physical file");
        }
        storedFileRepository.delete(storedFile);
        auditLogService.log("DELETED_FILE", "FILE", fileId, storedFile.getOriginalName());
    }

    public long totalStorageBytes() {
        return storedFileRepository.findAll().stream().mapToLong(StoredFile::getSizeBytes).sum();
    }

    private StoredFileResponse toResponse(StoredFile file) {
        return new StoredFileResponse(
                file.getId(),
                file.getOriginalName(),
                file.getContentType(),
                file.getSizeBytes(),
                file.getCategory(),
                file.getUploadedBy() == null ? "System" : file.getUploadedBy().getName(),
                file.getUploadedAt()
        );
    }
}
