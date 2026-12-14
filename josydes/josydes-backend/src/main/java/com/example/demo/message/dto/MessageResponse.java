package com.example.demo.message.dto;

import com.example.demo.message.Message;

import java.time.Instant;
import java.util.UUID;

public record MessageResponse(
        UUID id,
        String name,
        String email,
        String phone,
        String topic,
        String message,
        String status,
        Instant createdAt
) {
    public static MessageResponse fromEntity(Message message) {
        return new MessageResponse(
                message.getId(),
                message.getName(),
                message.getEmail(),
                message.getPhone(),
                message.getTopic(),
                message.getMessage(),
                message.getStatus(),
                message.getCreatedAt()
        );
    }
}
