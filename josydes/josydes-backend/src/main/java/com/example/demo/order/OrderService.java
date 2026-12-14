package com.example.demo.order;

import com.example.demo.common.exception.BusinessValidationException;
import com.example.demo.common.exception.ResourceNotFoundException;
import com.example.demo.communication.NotificationOutcome;
import com.example.demo.communication.NotificationService;
import com.example.demo.order.dto.OrderRequest;
import com.example.demo.order.dto.OrderResponse;
import com.example.demo.order.dto.OrderUpdateRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@Transactional(readOnly = true)
public class OrderService {

    private static final Set<String> STATUSES = Set.of("pending", "paid", "shipped", "delivered", "cancelled");
    private static final Set<String> PAYMENTS = Set.of("unpaid", "paid", "refunded");
    private static final Set<String> CONTACT_METHODS = Set.of("email", "whatsapp", "both");
    private static final Pattern PHONE = Pattern.compile("^\\+?[0-9][0-9\\s\\-()]{6,19}$");

    private final OrderRepository orderRepository;
    private final NotificationService notificationService;

    public OrderService(OrderRepository orderRepository, NotificationService notificationService) {
        this.orderRepository = orderRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public OrderResponse create(OrderRequest request) {
        if (request.customer() == null
                || request.customer().name() == null || request.customer().name().isBlank()) {
            throw new BusinessValidationException("Your name is required.");
        }
        String email = request.customer().email();
        if (email == null || !email.trim().matches("^\\S+@\\S+\\.\\S+$")) {
            throw new BusinessValidationException("A valid email address is required.");
        }
        if (request.items() == null || request.items().isEmpty()) {
            throw new BusinessValidationException("Your bag is empty.");
        }

        long subtotal = 0L;
        for (OrderItem item : request.items()) {
            if (item.name() == null || item.name().isBlank()) {
                throw new BusinessValidationException("Every order item needs a name.");
            }
            if (item.qty() <= 0) {
                throw new BusinessValidationException("Item quantity must be at least 1.");
            }
            if (item.price() < 0) {
                throw new BusinessValidationException("Item price cannot be negative.");
            }
            subtotal += item.price() * item.qty();
        }
        long shipping = request.shipping() == null ? 0L : Math.max(0L, request.shipping());
        String phone = blankToNull(request.customer().phone());
        if (phone != null && !PHONE.matcher(phone).matches()) {
            throw new BusinessValidationException("Enter a valid phone number, for example +250785435158.");
        }
        if (phone == null) {
            String method = normalizeContactMethod(request.contactMethod());
            if (!"email".equals(method)) {
                throw new BusinessValidationException("A phone number is required for WhatsApp messages.");
            }
        }

        Order order = new Order();
        order.setCustomerName(request.customer().name().trim());
        order.setCustomerEmail(email.trim().toLowerCase(Locale.ROOT));
        order.setCustomerPhone(phone);
        order.setCustomerAddress(blankToNull(request.customer().address()));
        order.setItems(request.items());
        order.setSubtotal(subtotal);
        order.setShipping(shipping);
        order.setTotal(subtotal + shipping);
        order.setCurrency(request.currency() == null || request.currency().isBlank() ? "RWF" : request.currency());
        order.setNote(blankToNull(request.note()));
        order.setStatus("pending");
        order.setPayment("unpaid");
        String contactMethod = normalizeContactMethod(request.contactMethod());
        order.setContactMethod(contactMethod);
        order.setEmailStatus("pending");
        order.setWhatsappStatus("not_requested");

        // Save first so a mail problem can never lose or duplicate the order.
        Order saved = orderRepository.save(order);
        NotificationOutcome outcome = notificationService.notifyOrder(saved, contactMethod);
        saved.setEmailStatus(outcome.emailStatus());
        saved.setWhatsappStatus(outcome.whatsappStatus());
        Order stored = orderRepository.save(saved);
        return OrderResponse.fromEntity(stored, outcome.whatsappUrl());
    }

    private String normalizeContactMethod(String value) {
        if (value == null || value.isBlank()) {
            return "email";
        }
        String method = value.trim().toLowerCase(Locale.ROOT);
        if (!CONTACT_METHODS.contains(method)) {
            throw new BusinessValidationException("Choose email, WhatsApp or both for your order.");
        }
        return method;
    }

    public List<OrderResponse> list(String search, String status, String payment) {
        String needle = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(o -> status == null || status.isBlank() || "all".equalsIgnoreCase(status)
                        || status.equalsIgnoreCase(o.getStatus()))
                .filter(o -> payment == null || payment.isBlank() || "all".equalsIgnoreCase(payment)
                        || payment.equalsIgnoreCase(o.getPayment()))
                .filter(o -> needle.isEmpty()
                        || contains(o.getRef(), needle)
                        || contains(o.getCustomerName(), needle)
                        || contains(o.getCustomerEmail(), needle))
                .map(OrderResponse::fromEntity)
                .toList();
    }

    public OrderResponse get(UUID id) {
        return OrderResponse.fromEntity(find(id));
    }

    @Transactional
    public OrderResponse update(UUID id, OrderUpdateRequest request) {
        Order order = find(id);
        if (request.status() != null) {
            String status = request.status().trim().toLowerCase(Locale.ROOT);
            if (!STATUSES.contains(status)) {
                throw new BusinessValidationException("Unsupported order status: " + request.status());
            }
            order.setStatus(status);
        }
        if (request.payment() != null) {
            String payment = request.payment().trim().toLowerCase(Locale.ROOT);
            if (!PAYMENTS.contains(payment)) {
                throw new BusinessValidationException("Unsupported payment state: " + request.payment());
            }
            order.setPayment(payment);
        }
        if (request.note() != null) {
            order.setNote(blankToNull(request.note()));
        }
        return OrderResponse.fromEntity(orderRepository.save(order));
    }

    @Transactional
    public void delete(UUID id) {
        if (!orderRepository.existsById(id)) {
            throw new ResourceNotFoundException("Order not found: " + id);
        }
        orderRepository.deleteById(id);
    }

    private Order find(UUID id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private boolean contains(String value, String needle) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(needle);
    }
}
