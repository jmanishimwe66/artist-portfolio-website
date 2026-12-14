package com.example.demo.order.dto;

public record OrderUpdateRequest(
        String status,
        String payment,
        String note
) {
}
