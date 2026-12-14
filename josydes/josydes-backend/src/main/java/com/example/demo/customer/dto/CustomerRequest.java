package com.example.demo.customer.dto;

/** Used by the admin panel to create or edit an account. */
public record CustomerRequest(
        String name,
        String email,
        String phone,
        String role,
        String status,
        String avatar
) {
}
