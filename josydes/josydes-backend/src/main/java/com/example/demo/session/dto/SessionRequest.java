package com.example.demo.session.dto;

import com.example.demo.common.Price;

/**
 * Accepts the admin panel shape ({ name, minutes, blurb, active }) and the
 * original backend shape ({ sessionType, durationMin, description }).
 */
public record SessionRequest(
        String name,
        String sessionType,
        Price price,
        Integer minutes,
        Integer durationMin,
        String blurb,
        String description,
        Boolean active
) {
    public String resolvedName() {
        if (name != null && !name.isBlank()) {
            return name.trim();
        }
        return sessionType == null ? null : sessionType.trim();
    }

    public Integer resolvedMinutes() {
        return minutes != null ? minutes : durationMin;
    }

    public String resolvedBlurb() {
        return blurb != null ? blurb : description;
    }
}
