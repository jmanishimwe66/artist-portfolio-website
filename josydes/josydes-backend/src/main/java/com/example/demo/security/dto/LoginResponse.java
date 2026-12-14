package com.example.demo.security.dto;

public record LoginResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        AdminUserResponse user
) {
}
