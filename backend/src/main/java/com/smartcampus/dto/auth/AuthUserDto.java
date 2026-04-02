package com.smartcampus.dto.auth;

public record AuthUserDto(
        Long id,
        String name,
        String email,
        String role,
        String status
) {
}
