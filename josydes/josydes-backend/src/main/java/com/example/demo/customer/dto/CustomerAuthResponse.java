package com.example.demo.customer.dto;

public record CustomerAuthResponse(
        String accessToken,
        String tokenType,
        long expiresIn,
        CustomerResponse user
) {
}
