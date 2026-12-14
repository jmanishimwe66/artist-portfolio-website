package com.example.demo.security.dto;

/**
 * Returned after a profile change. A fresh token is included so the panel
 * stays signed in when the sign-in email changes.
 */
public record ProfileResponse(
        AdminUserResponse user,
        String accessToken,
        long expiresIn
) {
}
