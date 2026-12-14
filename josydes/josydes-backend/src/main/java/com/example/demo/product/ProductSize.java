package com.example.demo.product;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum ProductSize {
    xs,
    s,
    m,
    l,
    xl,
    xxl;

    @JsonCreator
    public static ProductSize fromValue(String raw) {
        if (raw == null) {
            return null;
        }
        for (ProductSize candidate : values()) {
            if (candidate.name().equalsIgnoreCase(raw)) {
                return candidate;
            }
        }
        throw new IllegalArgumentException("Unsupported product size: " + raw);
    }
}
