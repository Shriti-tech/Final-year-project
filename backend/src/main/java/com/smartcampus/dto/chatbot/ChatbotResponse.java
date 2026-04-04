package com.smartcampus.dto.chatbot;

import java.util.List;

public record ChatbotResponse(
        String reply,
        boolean aiPowered,
        List<ChatMessageResponse> history
) {
}
