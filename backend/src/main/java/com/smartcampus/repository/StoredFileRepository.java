package com.smartcampus.repository;

import com.smartcampus.entity.StoredFile;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StoredFileRepository extends JpaRepository<StoredFile, Long> {
    @Override
    @EntityGraph(attributePaths = {"uploadedBy"})
    Optional<StoredFile> findById(Long id);

    @EntityGraph(attributePaths = {"uploadedBy"})
    List<StoredFile> findAllByOrderByUploadedAtDesc();

    long countByContentType(String contentType);
}
