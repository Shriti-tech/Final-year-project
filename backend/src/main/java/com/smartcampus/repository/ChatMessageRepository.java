package com.smartcampus.repository;

import com.smartcampus.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findTop50ByUser_IdOrderByCreatedAtDesc(Long userId);
}
