package com.example.demo.security.dto;

/** Editable fields of the signed-in administrator's own account. */
public record ProfileUpdateRequest(
        String name,
        String email,
        String phone,
        String avatar,
        String notificationEmail,
        Boolean notifyEmailEnabled
) {
}
