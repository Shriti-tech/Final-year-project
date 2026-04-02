package com.smartcampus.repository;

import com.smartcampus.entity.Announcement;
import com.smartcampus.entity.AnnouncementAudience;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findByAudienceInOrderByCreatedAtDesc(Collection<AnnouncementAudience> audiences);
}
