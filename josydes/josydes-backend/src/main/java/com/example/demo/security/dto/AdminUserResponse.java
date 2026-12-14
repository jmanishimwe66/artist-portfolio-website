package com.example.demo.security.dto;

import com.example.demo.security.AdminUser;

import java.util.UUID;

public record AdminUserResponse(
        UUID id,
        String name,
        String email,
        String phone,
        String role,
        String avatar,
        String notificationEmail,
        boolean notifyEmailEnabled
) {
    public static AdminUserResponse fromEntity(AdminUser admin) {
        return new AdminUserResponse(
                admin.getId(),
                admin.getName() == null || admin.getName().isBlank() ? "Administrator" : admin.getName(),
                admin.getEmail(),
                admin.getPhone(),
                admin.getRole(),
                admin.getAvatar(),
                admin.getNotificationEmail(),
                admin.getNotifyEmailEnabled()
        );
    }
}
