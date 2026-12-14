package com.example.demo.communication;

import com.example.demo.booking.Booking;
import com.example.demo.order.Order;
import com.example.demo.order.OrderItem;
import com.example.demo.security.AdminUser;
import com.example.demo.security.AdminUserRepository;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

/**
 * Sends order and booking requests to the website owner.
 *
 * Email: SMTP is used only when spring.mail.host is set. When it is not set,
 * the request is still saved and the email status becomes "skipped".
 *
 * WhatsApp: no message is delivered by the server. The server builds a
 * wa.me link with the full request text, and the customer sends it from
 * their own WhatsApp. The status is therefore "ready", never "sent".
 */
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private static final ZoneId SHOP_ZONE = ZoneId.of("Africa/Kigali");
    private static final DateTimeFormatter STAMP = DateTimeFormatter.ofPattern("d MMM yyyy, HH:mm")
            .withZone(SHOP_ZONE);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final AdminUserRepository adminUserRepository;
    private final String ownerEmail;
    private final String whatsappNumber;
    private final String mailFrom;

    public NotificationService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            AdminUserRepository adminUserRepository,
            @Value("${app.notify.owner-email:musajoselynes@gmail.com}") String ownerEmail,
            @Value("${app.notify.whatsapp-number:250785435158}") String whatsappNumber,
            @Value("${app.notify.mail-from:}") String mailFrom
    ) {
        this.mailSenderProvider = mailSenderProvider;
        this.adminUserRepository = adminUserRepository;
        this.ownerEmail = ownerEmail.trim();
        this.whatsappNumber = whatsappNumber.replaceAll("[^0-9]", "");
        this.mailFrom = mailFrom == null || mailFrom.isBlank() ? null : mailFrom.trim();
    }

    public String ownerWhatsAppNumber() {
        return whatsappNumber;
    }

    public NotificationOutcome notifyOrder(Order order, String contactMethod) {
        boolean wantsEmail = "email".equals(contactMethod) || "both".equals(contactMethod);
        boolean wantsWhatsApp = "whatsapp".equals(contactMethod) || "both".equals(contactMethod);

        String emailStatus = wantsEmail ? sendOrderEmail(order) : "skipped";
        String whatsappUrl = wantsWhatsApp ? whatsAppLink(orderMessage(order), whatsappNumber) : null;
        String whatsappStatus = wantsWhatsApp ? "ready" : "not_requested";
        return new NotificationOutcome(emailStatus, whatsappStatus, whatsappUrl);
    }

    public NotificationOutcome notifyBooking(Booking booking, String contactMethod) {
        boolean wantsEmail = "email".equals(contactMethod) || "both".equals(contactMethod);
        boolean wantsWhatsApp = "whatsapp".equals(contactMethod) || "both".equals(contactMethod);

        String emailStatus = wantsEmail ? sendBookingEmail(booking) : "skipped";
        String whatsappUrl = wantsWhatsApp ? whatsAppLink(bookingMessage(booking), whatsappNumber) : null;
        String whatsappStatus = wantsWhatsApp ? "ready" : "not_requested";
        return new NotificationOutcome(emailStatus, whatsappStatus, whatsappUrl);
    }

    /* ---------- message text (used by email and WhatsApp) ---------- */

    public String orderMessage(Order order) {
        StringBuilder text = new StringBuilder();
        text.append("New JOSYDES order ").append(order.getRef()).append('\n').append('\n');
        text.append("Customer: ").append(order.getCustomerName()).append('\n');
        text.append("Phone: ").append(nonEmpty(order.getCustomerPhone())).append('\n');
        text.append("Email: ").append(order.getCustomerEmail()).append('\n');
        if (order.getCustomerAddress() != null && !order.getCustomerAddress().isBlank()) {
            text.append("Delivery address: ").append(order.getCustomerAddress()).append('\n');
        }
        text.append('\n').append("Items:").append('\n');
        for (OrderItem item : safeItems(order)) {
            text.append("- ").append(item.name())
                    .append(item.category() == null || item.category().isBlank() ? "" : " [" + item.category() + "]")
                    .append(item.size() == null || item.size().isBlank() ? "" : " (size " + item.size() + ")")
                    .append(", qty ").append(item.qty())
                    .append(", unit ").append(money(item.price(), order.getCurrency()))
                    .append(", line ").append(money(item.price() * item.qty(), order.getCurrency()))
                    .append('\n');
        }
        text.append('\n');
        text.append("Subtotal: ").append(money(order.getSubtotal(), order.getCurrency())).append('\n');
        text.append("Delivery: ").append(money(order.getShipping(), order.getCurrency())).append('\n');
        text.append("Total: ").append(money(order.getTotal(), order.getCurrency())).append('\n');
        if (order.getNote() != null && !order.getNote().isBlank()) {
            text.append('\n').append("Customer notes: ").append(order.getNote()).append('\n');
        }
        text.append('\n').append("Submitted: ").append(STAMP.format(order.getCreatedAt() == null ? Instant.now() : order.getCreatedAt()));
        return text.toString();
    }

    public String bookingMessage(Booking booking) {
        StringBuilder text = new StringBuilder();
        text.append("New JOSYDES wellness booking ").append(booking.getRef()).append('\n').append('\n');
        text.append("Customer: ").append(booking.getCustomerName()).append('\n');
        text.append("Phone: ").append(nonEmpty(booking.getPhone())).append('\n');
        text.append("Email: ").append(booking.getCustomerEmail()).append('\n');
        if (booking.getSession() != null) {
            text.append("Service: ").append(booking.getSession().getSessionType()).append('\n');
        }
        if (booking.getSlot() != null) {
            text.append("Date: ").append(STAMP.format(booking.getSlot().getBeginTime())).append('\n');
            text.append("Time: ").append(timeOnly(booking.getSlot().getBeginTime()))
                    .append(" - ").append(timeOnly(booking.getSlot().getEndTime())).append('\n');
        }
        text.append("Format: ").append(booking.getMode() == null ? "online" : booking.getMode()).append('\n');
        if (booking.getDetails() != null && !booking.getDetails().isBlank()) {
            text.append('\n').append("Customer notes: ").append(booking.getDetails()).append('\n');
        }
        text.append('\n').append("Submitted: ").append(STAMP.format(booking.getCreatedAt() == null ? Instant.now() : booking.getCreatedAt()));
        return text.toString();
    }

    /* ---------- email ---------- */

    private String sendOrderEmail(Order order) {
        String subject = "New order " + order.getRef() + " - JOSYDES";
        return sendEmail(subject, orderMessage(order), htmlBlock(
                "New order " + order.getRef(),
                orderLines(order),
                order.getCustomerEmail()
        ));
    }

    private String sendBookingEmail(Booking booking) {
        String subject = "New booking " + booking.getRef() + " - JOSYDES";
        return sendEmail(subject, bookingMessage(booking), htmlBlock(
                "New booking " + booking.getRef(),
                bookingLines(booking),
                booking.getCustomerEmail()
        ));
    }

    private String sendEmail(String subject, String plainText, String html) {
        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (sender == null) {
            log.info("Email not configured (spring.mail.host is empty). Notification skipped: {}", subject);
            return "skipped";
        }
        Optional<String> recipient = resolveRecipient();
        if (recipient.isEmpty()) {
            log.warn("No owner email address is configured. Notification skipped: {}", subject);
            return "skipped";
        }
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(recipient.get());
            helper.setSubject(subject);
            if (mailFrom != null) {
                helper.setFrom(mailFrom);
            }
            helper.setText(plainText, html);
            sender.send(message);
            return "sent";
        } catch (Exception ex) {
            log.error("Could not send notification email '{}': {}", subject, ex.getMessage());
            return "failed";
        }
    }

    /** Uses the admin preference when it is set, otherwise the configured owner address. */
    private Optional<String> resolveRecipient() {
        List<AdminUser> admins = adminUserRepository.findAll();
        for (AdminUser admin : admins) {
            if (Boolean.FALSE.equals(admin.getNotifyEmailEnabled())) {
                return Optional.empty();
            }
            if (admin.getNotificationEmail() != null && !admin.getNotificationEmail().isBlank()) {
                return Optional.of(admin.getNotificationEmail().trim());
            }
        }
        return ownerEmail.isBlank() ? Optional.empty() : Optional.of(ownerEmail);
    }

    /* ---------- whatsapp ---------- */

    public String whatsAppLink(String text, String number) {
        return "https://wa.me/" + number + "?text=" + URLEncoder.encode(text, StandardCharsets.UTF_8);
    }

    /* ---------- formatting helpers ---------- */

    private String money(long amount, String currency) {
        String code = currency == null || currency.isBlank() ? "RWF" : currency.toUpperCase(Locale.ROOT);
        String value = String.format(Locale.US, "%,d", amount);
        return "RWF".equals(code) ? value + " RWF" : code + " " + value;
    }

    private String timeOnly(Instant instant) {
        return DateTimeFormatter.ofPattern("HH:mm").withZone(SHOP_ZONE).format(instant);
    }

    private String nonEmpty(String value) {
        return value == null || value.isBlank() ? "-" : value;
    }

    private List<OrderItem> safeItems(Order order) {
        return order.getItems() == null ? List.of() : order.getItems();
    }

    private String rows(List<String[]> lines) {
        StringBuilder html = new StringBuilder();
        for (String[] line : lines) {
            html.append("<tr><td style=\"padding:6px 0;color:#7A7167;\">").append(escape(line[0]))
                    .append("</td><td style=\"padding:6px 0;text-align:right;\">")
                    .append(escape(line[1])).append("</td></tr>");
        }
        return html.toString();
    }

    private List<String[]> orderLines(Order order) {
        List<String[]> lines = new java.util.ArrayList<>();
        lines.add(new String[]{"Order reference", order.getRef()});
        lines.add(new String[]{"Customer", order.getCustomerName()});
        lines.add(new String[]{"Phone", nonEmpty(order.getCustomerPhone())});
        lines.add(new String[]{"Email", order.getCustomerEmail()});
        if (order.getCustomerAddress() != null && !order.getCustomerAddress().isBlank()) {
            lines.add(new String[]{"Delivery address", order.getCustomerAddress()});
        }
        for (OrderItem item : safeItems(order)) {
            String label = item.qty() + " x " + item.name()
                    + (item.category() == null || item.category().isBlank() ? "" : " [" + item.category() + "]")
                    + (item.size() == null || item.size().isBlank() ? "" : " (size " + item.size() + ")");
            lines.add(new String[]{label, money(item.price() * item.qty(), order.getCurrency())});
        }
        lines.add(new String[]{"Subtotal", money(order.getSubtotal(), order.getCurrency())});
        lines.add(new String[]{"Delivery", money(order.getShipping(), order.getCurrency())});
        lines.add(new String[]{"Total", money(order.getTotal(), order.getCurrency())});
        if (order.getNote() != null && !order.getNote().isBlank()) {
            lines.add(new String[]{"Customer notes", order.getNote()});
        }
        lines.add(new String[]{"Submitted", STAMP.format(order.getCreatedAt() == null ? Instant.now() : order.getCreatedAt())});
        return lines;
    }

    private List<String[]> bookingLines(Booking booking) {
        List<String[]> lines = new java.util.ArrayList<>();
        lines.add(new String[]{"Booking reference", booking.getRef()});
        lines.add(new String[]{"Customer", booking.getCustomerName()});
        lines.add(new String[]{"Phone", nonEmpty(booking.getPhone())});
        lines.add(new String[]{"Email", booking.getCustomerEmail()});
        if (booking.getSession() != null) {
            lines.add(new String[]{"Service", booking.getSession().getSessionType()});
        }
        if (booking.getSlot() != null) {
            lines.add(new String[]{"Date", STAMP.format(booking.getSlot().getBeginTime()).split(",")[0]});
            lines.add(new String[]{"Time", timeOnly(booking.getSlot().getBeginTime()) + " - " + timeOnly(booking.getSlot().getEndTime())});
        }
        lines.add(new String[]{"Format", booking.getMode() == null ? "online" : booking.getMode()});
        if (booking.getDetails() != null && !booking.getDetails().isBlank()) {
            lines.add(new String[]{"Customer notes", booking.getDetails()});
        }
        lines.add(new String[]{"Submitted", STAMP.format(booking.getCreatedAt() == null ? Instant.now() : booking.getCreatedAt())});
        return lines;
    }

    /** Small table-based template: safe in every mail client and in the dark. */
    private String htmlBlock(String heading, List<String[]> lines, String customerEmail) {
        return "<div style=\"font-family:Georgia,serif;background:#FBF8F3;padding:24px;\">"
                + "<div style=\"max-width:620px;margin:0 auto;background:#FFFFFF;border-top:3px solid #BF7D29;padding:26px 28px;\">"
                + "<p style=\"margin:0 0 4px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#9A5F1A;\">JOSYDES</p>"
                + "<h1 style=\"margin:0 0 18px;font-size:24px;font-weight:500;color:#111111;\">" + escape(heading) + "</h1>"
                + "<table style=\"width:100%;border-collapse:collapse;font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#3F3A35;\">"
                + rows(lines)
                + "</table>"
                + "<p style=\"font-family:Helvetica,Arial,sans-serif;font-size:13px;color:#7A7167;margin:22px 0 0;\">"
                + "Reply to this customer at <a href=\"mailto:" + escape(customerEmail) + "\" style=\"color:#9A5F1A;\">"
                + escape(customerEmail) + "</a>."
                + "</p>"
                + "<p style=\"font-family:Helvetica,Arial,sans-serif;font-size:13px;color:#7A7167;margin:6px 0 0;\">"
                + "This request was submitted on the JOSYDES website and also appears in the admin panel."
                + "</p>"
                + "</div></div>";
    }

    private String escape(String value) {
        if (value == null) {
            return "";
        }
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;");
    }
}
