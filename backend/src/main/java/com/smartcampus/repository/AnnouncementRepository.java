package com.smartcampus.repository;

import com.smartcampus.entity.Announcement;
import com.smartcampus.entity.AnnouncementAudience;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    @Override
    @EntityGraph(attributePaths = {"createdBy"})
    List<Announcement> findAll();

    @Override
    @EntityGraph(attributePaths = {"createdBy"})
    Optional<Announcement> findById(Long id);

    @EntityGraph(attributePaths = {"createdBy"})
    List<Announcement> findByAudienceInOrderByCreatedAtDesc(List<AnnouncementAudience> audiences);

    @EntityGraph(attributePaths = {"createdBy"})
    List<Announcement> findByPublishedAtIsNullAndScheduledForLessThanEqual(LocalDateTime time);
}
