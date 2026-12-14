package com.example.demo.booking.dto;

import com.example.demo.booking.Booking;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * One shape for both apps. The admin panel reads ref/name/email/status/mode/notes,
 * the storefront reads ref/name/email after booking.
 */
public record BookingResponse(
        UUID id,
        String ref,
        String name,
        String customerName,
        String email,
        String customerEmail,
        String phone,
        String notes,
        String details,
        String status,
        String mode,
        String note,
        UUID slotId,
        Instant slotBeginTime,
        Instant slotEndTime,
        String date,
        String time,
        UUID sessionId,
        String session,
        String sessionType,
        Object price,
        String contactMethod,
        String emailStatus,
        String whatsappStatus,
        String whatsappUrl,
        Instant createdAt
) {
    private static final ZoneId SHOP_ZONE = ZoneId.of("Africa/Kigali");
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(SHOP_ZONE);
    private static final DateTimeFormatter CLOCK = DateTimeFormatter.ofPattern("HH:mm").withZone(SHOP_ZONE);

    public static BookingResponse fromEntity(Booking booking) {
        return fromEntity(booking, null);
    }

    public static BookingResponse fromEntity(Booking booking, String whatsappUrl) {
        Instant begin = booking.getSlot().getBeginTime();
        String sessionName = booking.getSession().getSessionType();
        return new BookingResponse(
                booking.getId(),
                booking.getRef(),
                booking.getCustomerName(),
                booking.getCustomerName(),
                booking.getCustomerEmail(),
                booking.getCustomerEmail(),
                booking.getPhone(),
                booking.getDetails(),
                booking.getDetails(),
                booking.getStatus() == null ? "pending" : booking.getStatus(),
                booking.getMode() == null ? "online" : booking.getMode(),
                booking.getNote(),
                booking.getSlot().getId(),
                begin,
                booking.getSlot().getEndTime(),
                DAY.format(begin),
                CLOCK.format(begin),
                booking.getSession().getId(),
                sessionName,
                sessionName,
                booking.getSession().getPrice(),
                booking.getContactMethod(),
                booking.getEmailStatus(),
                booking.getWhatsappStatus(),
                whatsappUrl,
                booking.getCreatedAt()
        );
    }
}
