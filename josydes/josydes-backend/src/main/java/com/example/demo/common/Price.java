package com.example.demo.common;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;
import java.math.RoundingMode;

public record Price(
        @NotNull(message = "rwf price is required")
        @PositiveOrZero(message = "rwf price must be zero or positive")
        Long rwf,

        @NotNull(message = "usd price is required")
        @DecimalMin(value = "0.00", message = "usd price must be zero or positive")
        @Digits(integer = 10, fraction = 2, message = "usd price must have at most 2 decimal places")
        BigDecimal usd
) {

    private static final BigDecimal RWF_PER_USD = new BigDecimal("1300");

    /**
     * The storefront and the admin panel send prices in different shapes, and USD is
     * optional in the admin panel. This method fills the missing side of the pair so
     * the database check constraint (both keys, both numbers) always passes.
     */
    public Price normalized() {
        Long safeRwf = rwf;
        BigDecimal safeUsd = usd;
        if (safeRwf == null && safeUsd == null) {
            safeRwf = 0L;
            safeUsd = BigDecimal.ZERO;
        } else if (safeRwf == null) {
            safeRwf = safeUsd.multiply(RWF_PER_USD).setScale(0, RoundingMode.HALF_UP).longValue();
        } else if (safeUsd == null) {
            safeUsd = BigDecimal.valueOf(safeRwf)
                    .divide(RWF_PER_USD, 2, RoundingMode.HALF_UP);
        }
        return new Price(safeRwf, safeUsd.setScale(2, RoundingMode.HALF_UP));
    }
}
