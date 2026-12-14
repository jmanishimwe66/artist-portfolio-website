package com.example.demo.order.dto;

import com.example.demo.order.OrderItem;

import java.util.List;

/**
 * contactMethod is the customer's choice: "email", "whatsapp" or "both".
 * It defaults to "email" when it is not sent.
 */
public record OrderRequest(
        CustomerInfo customer,
        List<OrderItem> items,
        Long shipping,
        String currency,
        String note,
        String contactMethod
) {
    public record CustomerInfo(String name, String email, String phone, String address) {
    }
}
