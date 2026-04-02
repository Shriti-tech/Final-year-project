package com.smartcampus.service;

import com.smartcampus.exception.BadRequestException;
import com.smartcampus.security.CustomUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    public CustomUserDetails getCurrentUserDetails() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails details)) {
            throw new BadRequestException("Authenticated user not available");
        }
        return details;
    }

    public Long getCurrentUserId() {
        return getCurrentUserDetails().getId();
    }

    public String getCurrentRole() {
        return getCurrentUserDetails().getRole();
    }

    public boolean isAdmin() {
        return "ADMIN".equals(getCurrentRole());
    }
}
