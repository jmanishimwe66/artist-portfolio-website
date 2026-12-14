package com.example.demo.slot.dto;

import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public record SlotRequest(
        @NotNull(message = "beginTime is required")
        Instant beginTime,

        @NotNull(message = "endTime is required")
        Instant endTime
) {
}
