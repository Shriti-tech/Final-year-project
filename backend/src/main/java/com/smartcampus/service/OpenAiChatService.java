package com.smartcampus.service;

import com.smartcampus.exception.BadRequestException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class OpenAiChatService {

    private final OpenAiProperties properties;
    private final RestClient restClient;

    public OpenAiChatService(OpenAiProperties properties) {
        this.properties = properties;
        this.restClient = RestClient.builder()
                .baseUrl("https://api.openai.com/v1")
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    public boolean isAvailable() {
        return properties.isEnabled() && StringUtils.hasText(properties.getApiKey());
    }

    public String generateReply(String systemPrompt, String userPrompt) {
        if (!isAvailable()) {
            throw new BadRequestException("AI assistant is not configured");
        }

        Map<String, Object> payload = Map.of(
                "model", properties.getModel(),
                "input", List.of(
                        Map.of(
                                "role", "system",
                                "content", List.of(Map.of("type", "input_text", "text", systemPrompt))
                        ),
                        Map.of(
                                "role", "user",
                                "content", List.of(Map.of("type", "input_text", "text", userPrompt))
                        )
                )
        );

        @SuppressWarnings("unchecked")
        Map<String, Object> response = restClient.post()
                .uri("/responses")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + properties.getApiKey())
                .body(payload)
                .retrieve()
                .body(Map.class);

        String text = extractText(response);
        if (!StringUtils.hasText(text)) {
            throw new BadRequestException("AI assistant returned an empty response");
        }
        return text.trim();
    }

    private String extractText(Map<String, Object> response) {
        if (response == null) {
            return null;
        }

        Object output = response.get("output");
        if (output instanceof List<?> outputItems) {
            for (Object item : outputItems) {
                if (!(item instanceof Map<?, ?> itemMap)) {
                    continue;
                }
                Object content = itemMap.get("content");
                if (!(content instanceof List<?> contentItems)) {
                    continue;
                }
                for (Object contentItem : contentItems) {
                    if (!(contentItem instanceof Map<?, ?> contentMap)) {
                        continue;
                    }
                    Object text = contentMap.get("text");
                    if (text instanceof String textValue && StringUtils.hasText(textValue)) {
                        return textValue;
                    }
                }
            }
        }

        Object outputText = response.get("output_text");
        return outputText instanceof String textValue ? textValue : null;
    }
}
