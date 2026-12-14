package com.example.demo.order.dto;

import com.example.demo.order.Order;
import com.example.demo.order.OrderItem;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * whatsappUrl is filled in only right after a customer submits an order and
 * chose WhatsApp. It is a pre-filled wa.me conversation the customer must
 * send themselves; the server never claims delivery.
 */
public record OrderResponse(
        UUID id,
        String ref,
        CustomerInfo customer,
        List<OrderItem> items,
        long subtotal,
        long shipping,
        long total,
        String currency,
        String status,
        String payment,
        String note,
        String contactMethod,
        String emailStatus,
        String whatsappStatus,
        String whatsappUrl,
        Instant createdAt,
        Instant updatedAt
) {
    public record CustomerInfo(String name, String email, String phone, String address) {
    }

    public static OrderResponse fromEntity(Order order) {
        return fromEntity(order, null);
    }

    public static OrderResponse fromEntity(Order order, String whatsappUrl) {
        return new OrderResponse(
                order.getId(),
                order.getRef(),
                new CustomerInfo(
                        order.getCustomerName(),
                        order.getCustomerEmail(),
                        order.getCustomerPhone(),
                        order.getCustomerAddress()),
                order.getItems() == null ? List.of() : order.getItems(),
                order.getSubtotal() == null ? 0 : order.getSubtotal(),
                order.getShipping() == null ? 0 : order.getShipping(),
                order.getTotal() == null ? 0 : order.getTotal(),
                order.getCurrency(),
                order.getStatus(),
                order.getPayment(),
                order.getNote(),
                order.getContactMethod(),
                order.getEmailStatus(),
                order.getWhatsappStatus(),
                whatsappUrl,
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }
}
