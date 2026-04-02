package com.smartcampus.controller;

import com.smartcampus.dto.auth.AuthResponse;
import com.smartcampus.dto.auth.AuthUserDto;
import com.smartcampus.dto.auth.LoginRequest;
import com.smartcampus.dto.auth.RegisterRequest;
import com.smartcampus.dto.auth.RegistrationResponse;
import com.smartcampus.security.CustomUserDetails;
import com.smartcampus.service.AuthService;
import com.smartcampus.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final CurrentUserService currentUserService;

    public AuthController(AuthService authService, CurrentUserService currentUserService) {
        this.authService = authService;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<RegistrationResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthUserDto> me() {
        CustomUserDetails user = currentUserService.getCurrentUserDetails();
        return ResponseEntity.ok(new AuthUserDto(user.getId(), user.getName(), user.getUsername(), user.getRole(), user.getStatus()));
    }
}
