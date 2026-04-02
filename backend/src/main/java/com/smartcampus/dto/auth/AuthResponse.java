package com.smartcampus.dto.auth;

public record AuthResponse(
        String token,
        AuthUserDto user
) {
}
