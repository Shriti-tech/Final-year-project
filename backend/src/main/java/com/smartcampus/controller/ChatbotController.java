package com.smartcampus.controller;

import com.smartcampus.dto.chatbot.ChatMessageResponse;
import com.smartcampus.dto.chatbot.ChatbotRequest;
import com.smartcampus.dto.chatbot.ChatbotResponse;
import com.smartcampus.service.ChatbotService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/chatbot")
@PreAuthorize("hasRole('STUDENT')")
public class ChatbotController {

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }

    @PostMapping
    public ResponseEntity<ChatbotResponse> chat(@Valid @RequestBody ChatbotRequest request) {
        return ResponseEntity.ok(chatbotService.chat(request));
    }

    @GetMapping("/history")
    public ResponseEntity<List<ChatMessageResponse>> history() {
        return ResponseEntity.ok(chatbotService.getHistoryForCurrentStudent());
    }
}
