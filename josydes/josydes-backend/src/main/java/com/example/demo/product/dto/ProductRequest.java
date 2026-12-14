package com.example.demo.product.dto;

import com.example.demo.common.Price;
import com.example.demo.product.ProductCategory;
import com.example.demo.product.ProductSize;

import java.util.List;

/**
 * Accepts both shapes used by the two frontends:
 * admin:   { name, category, price, stock, sizes, note, image, active }
 * legacy:  { productName, description, stockQty, size, imageUrl }
 */
public record ProductRequest(
        String name,
        String productName,
        Price price,
        String note,
        String description,
        List<String> sizes,
        ProductSize size,
        ProductCategory category,
        String image,
        String imageUrl,
        Integer stock,
        Integer stockQty,
        Boolean active
) {
    public String resolvedName() {
        return name != null && !name.isBlank() ? name.trim() : (productName == null ? null : productName.trim());
    }

    public String resolvedNote() {
        if (note != null) {
            return note;
        }
        return description;
    }

    public String resolvedImage() {
        if (image != null) {
            return image;
        }
        return imageUrl;
    }

    public Integer resolvedStock() {
        if (stock != null) {
            return stock;
        }
        return stockQty;
    }
}
