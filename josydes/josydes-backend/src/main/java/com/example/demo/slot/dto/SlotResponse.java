package com.example.demo.slot.dto;

import com.example.demo.slot.Slot;

import java.time.Instant;
import java.util.UUID;

public record SlotResponse(
        UUID id,
        Instant beginTime,
        Instant endTime,
        boolean available
) {
    public static SlotResponse fromEntity(Slot slot, boolean available) {
        return new SlotResponse(
                slot.getId(),
                slot.getBeginTime(),
                slot.getEndTime(),
                available
        );
    }
}
