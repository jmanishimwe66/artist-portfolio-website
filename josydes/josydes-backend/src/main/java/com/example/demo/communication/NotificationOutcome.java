package com.example.demo.communication;

/**
 * Result of sending one customer request to the website owner.
 *
 * emailStatus:    "sent", "failed", "skipped" (email not chosen or not configured)
 * whatsappStatus: "ready"  (message prepared, customer must press send),
 *                 "not_requested" (customer did not choose WhatsApp)
 * whatsappUrl:    wa.me link with the request details pre-filled, or null
 */
public record NotificationOutcome(String emailStatus, String whatsappStatus, String whatsappUrl) {

    public static NotificationOutcome none() {
        return new NotificationOutcome("skipped", "not_requested", null);
    }
}
