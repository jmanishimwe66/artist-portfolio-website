package com.example.demo.product.dto;

import com.example.demo.common.Price;
import com.example.demo.product.Product;
import com.example.demo.product.ProductCategory;
import com.example.demo.product.ProductSize;

import java.util.List;
import java.util.UUID;

/**
 * One response shape for both apps: the admin panel reads {@code name/sizes/stock/note/image/active}
 * and the storefront reads the same names. The original backend names are kept as aliases so
 * existing clients keep working.
 */
public record ProductResponse(
        UUID id,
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
    public static ProductResponse fromEntity(Product product) {
        List<String> sizes = product.getSizes() == null ? List.of() : product.getSizes();
        String note = product.getNote() != null ? product.getNote() : product.getDescription();
        return new ProductResponse(
                product.getId(),
                product.getProductName(),
                product.getProductName(),
                product.getPrice(),
                note,
                product.getDescription(),
                sizes,
                product.getSize(),
                product.getCategory(),
                product.getImageUrl(),
                product.getImageUrl(),
                product.getStockQty(),
                product.getStockQty(),
                product.getActive() == null || product.getActive()
        );
    }
}
