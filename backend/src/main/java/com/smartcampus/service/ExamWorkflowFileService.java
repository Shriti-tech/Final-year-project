package com.smartcampus.service;

import com.smartcampus.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class ExamWorkflowFileService {

    private final Path storageRoot;

    public ExamWorkflowFileService(@Value("${app.storage.upload-dir:uploads}") String uploadDir) {
        this.storageRoot = Paths.get(uploadDir, "exam-workflow").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.storageRoot);
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to initialize exam workflow storage", exception);
        }
    }

    public StoredExamFile storeQuestionPaper(MultipartFile file) {
        return store(file, "question-papers", List.of("application/pdf"));
    }

    public StoredExamFile storeAnswerKey(MultipartFile file) {
        return store(file, "answer-keys", List.of("application/pdf"));
    }

    public StoredExamFile storeSubmission(MultipartFile file) {
        return store(file, "submissions", List.of("application/pdf", "image/png", "image/jpeg", "image/jpg"));
    }

    public Resource loadAsResource(String filePath) {
        try {
            Path path = Path.of(filePath).toAbsolutePath().normalize();
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists()) {
                throw new BadRequestException("Requested file is not available");
            }
            return resource;
        } catch (IOException exception) {
            throw new BadRequestException("Unable to access requested file");
        }
    }

    private StoredExamFile store(MultipartFile file, String folder, List<String> allowedTypes) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please choose a file to upload");
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();
        if (!allowedTypes.contains(contentType)) {
            throw new BadRequestException("Unsupported file type for this upload");
        }

        Path targetFolder = storageRoot.resolve(folder);
        try {
            Files.createDirectories(targetFolder);
            String originalName = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
            String storedName = UUID.randomUUID() + "-" + originalName.replaceAll("[^a-zA-Z0-9._-]", "_");
            Path targetPath = targetFolder.resolve(storedName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            return new StoredExamFile(originalName, targetPath.toString());
        } catch (IOException exception) {
            throw new BadRequestException("Unable to store uploaded file");
        }
    }

    public record StoredExamFile(String originalName, String filePath) {
    }
}
