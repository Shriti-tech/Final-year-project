package com.smartcampus.repository;

import com.smartcampus.entity.Notification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    @EntityGraph(attributePaths = {"announcement", "announcement.createdBy", "user"})
    List<Notification> findByUser_IdOrderByCreatedAtDesc(Long userId);

    long countByUser_IdAndReadFlagFalse(Long userId);

    @Override
    @EntityGraph(attributePaths = {"announcement", "announcement.createdBy", "user"})
    Optional<Notification> findById(Long id);
}
