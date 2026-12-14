package com.example.demo.security.dto;

public record PasswordChangeRequest(
        String currentPassword,
        String newPassword,
        String confirmPassword
) {
}
