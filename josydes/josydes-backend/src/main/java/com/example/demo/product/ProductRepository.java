package com.example.demo.product;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {

    List<Product> findByCategory(ProductCategory category);

    List<Product> findBySize(ProductSize size);

    List<Product> findByCategoryAndSize(ProductCategory category, ProductSize size);
}
