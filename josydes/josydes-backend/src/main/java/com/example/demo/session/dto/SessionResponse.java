package com.example.demo.session.dto;

import com.example.demo.common.Price;
import com.example.demo.session.WellnessSession;

import java.util.UUID;

/**
 * Returns both naming styles: the admin panel uses name/minutes/blurb/active,
 * while the original backend API used sessionType/durationMin/description.
 */
public record SessionResponse(
        UUID id,
        String name,
        String sessionType,
        Price price,
        Integer minutes,
        Integer durationMin,
        String blurb,
        String description,
        Boolean active
) {
    public static SessionResponse fromEntity(WellnessSession session) {
        boolean active = session.getActive() == null || session.getActive();
        return new SessionResponse(
                session.getId(),
                session.getSessionType(),
                session.getSessionType(),
                session.getPrice(),
                session.getDurationMin(),
                session.getDurationMin(),
                session.getDescription(),
                session.getDescription(),
                active
        );
    }
}
