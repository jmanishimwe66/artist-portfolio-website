package com.example.demo.booking.dto;

import java.util.UUID;

/** Fields the admin panel can change on an existing booking. */
public record BookingUpdateRequest(
        String status,
        String mode,
        String note,
        UUID slotId
) {
}
