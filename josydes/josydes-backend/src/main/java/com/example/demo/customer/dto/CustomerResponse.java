package com.example.demo.customer.dto;

import com.example.demo.customer.Customer;

import java.time.Instant;
import java.util.UUID;

public record CustomerResponse(
        UUID id,
        String name,
        String email,
        String phone,
        String role,
        String status,
        String avatar,
        long orders,
        long bookings,
        Instant createdAt
) {
    public static CustomerResponse fromEntity(Customer customer, long orders, long bookings) {
        return new CustomerResponse(
                customer.getId(),
                customer.getName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getRole(),
                customer.getStatus(),
                customer.getAvatar(),
                orders,
                bookings,
                customer.getCreatedAt()
        );
    }
}
