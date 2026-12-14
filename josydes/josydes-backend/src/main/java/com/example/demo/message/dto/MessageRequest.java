package com.example.demo.message.dto;

public record MessageRequest(
        String name,
        String email,
        String phone,
        String topic,
        String message
) {
}
