package com.example.demo.booking.dto;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/**
 * Accepts both frontend shapes:
 * storefront: { sessionId, slotId, mode, name, email, phone, notes }
 * original:   { customerName, customerEmail, details, slotId, sessionId }
 */
public record BookingRequest(
        String name,
        String customerName,
        String email,
        String customerEmail,
        String phone,
        String notes,
        String details,
        String mode,
        String contactMethod,
        @NotNull(message = "slotId is required")
        UUID slotId,
        @NotNull(message = "sessionId is required")
        UUID sessionId
) {
    public String resolvedName() {
        if (name != null && !name.isBlank()) {
            return name.trim();
        }
        return customerName == null ? null : customerName.trim();
    }

    public String resolvedEmail() {
        if (email != null && !email.isBlank()) {
            return email.trim();
        }
        return customerEmail == null ? null : customerEmail.trim();
    }

    public String resolvedNotes() {
        return notes != null ? notes : details;
    }
}
