package com.example.demo.product;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum ProductCategory {
    fashion,
    candles;

    @JsonCreator
    public static ProductCategory fromValue(String raw) {
        if (raw == null) {
            return null;
        }
        for (ProductCategory candidate : values()) {
            if (candidate.name().equalsIgnoreCase(raw)) {
                return candidate;
            }
        }
        throw new IllegalArgumentException("Unsupported product category: " + raw);
    }
}
