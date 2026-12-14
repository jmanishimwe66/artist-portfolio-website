package com.example.demo.product;

import com.example.demo.common.exception.BusinessValidationException;
import com.example.demo.common.exception.ResourceNotFoundException;
import com.example.demo.product.dto.ProductRequest;
import com.example.demo.product.dto.ProductResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<ProductResponse> listProducts(ProductCategory category, ProductSize size, Boolean active, String search) {
        String needle = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        return productRepository.findAll().stream()
                .filter(p -> category == null || p.getCategory() == category)
                .filter(p -> active == null || Boolean.valueOf(active).equals(p.getActive() == null || p.getActive()))
                .filter(p -> size == null || matchesSize(p, size))
                .filter(p -> needle.isEmpty()
                        || contains(p.getProductName(), needle)
                        || contains(p.getNote(), needle)
                        || contains(p.getDescription(), needle))
                .map(ProductResponse::fromEntity)
                .toList();
    }

    private boolean matchesSize(Product product, ProductSize size) {
        String wanted = size.name();
        if (product.getSizes() != null) {
            for (String candidate : product.getSizes()) {
                if (candidate != null && candidate.trim().equalsIgnoreCase(wanted)) {
                    return true;
                }
            }
        }
        return product.getSize() != null && product.getSize() == size;
    }

    private boolean contains(String value, String needle) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(needle);
    }

    public ProductResponse getProduct(UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        return ProductResponse.fromEntity(product);
    }

    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        Product product = new Product();
        applyRequest(product, request);
        return ProductResponse.fromEntity(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updateProduct(UUID id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        applyRequest(product, request);
        return ProductResponse.fromEntity(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(UUID id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found: " + id);
        }
        productRepository.deleteById(id);
    }

    private void applyRequest(Product product, ProductRequest request) {
        String name = request.resolvedName();
        if (name == null || name.isBlank()) {
            throw new BusinessValidationException("A product name is required.");
        }
        if (request.price() == null) {
            throw new BusinessValidationException("A price is required.");
        }
        if (request.category() == null) {
            throw new BusinessValidationException("A category is required (fashion or candles).");
        }
        Integer stock = request.resolvedStock();
        if (stock != null && stock < 0) {
            throw new BusinessValidationException("Stock cannot be negative.");
        }

        List<String> sizes = request.sizes() == null ? new ArrayList<>() : new ArrayList<>(request.sizes());
        sizes.removeIf(s -> s == null || s.isBlank());
        sizes.replaceAll(s -> s.trim().toUpperCase(Locale.ROOT));

        ProductSize single = request.size();
        if (single == null && !sizes.isEmpty()) {
            single = ProductSize.fromValue(sizes.get(0));
        }

        product.setProductName(name);
        product.setPrice(request.price().normalized());
        product.setNote(request.resolvedNote());
        product.setDescription(request.resolvedNote());
        product.setSizes(sizes);
        product.setSize(single);
        product.setCategory(request.category());
        product.setImageUrl(request.resolvedImage());
        product.setStockQty(stock == null ? 0 : stock);
        product.setActive(request.active() == null || request.active());
    }
}
