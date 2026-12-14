package com.example.demo.order;

/** A single line of a customer order, stored as JSON inside the order row. */
public record OrderItem(
        String productId,
        String name,
        long price,
        int qty,
        String size,
        String image,
        String category
) {
    /** Older orders have no category in their JSON. */
    public OrderItem(String productId, String name, long price, int qty, String size, String image) {
        this(productId, name, price, qty, size, image, null);
    }
}
