package com.example.demo.order;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {

    long countByCustomerEmailIgnoreCase(String email);

    List<Order> findAllByOrderByCreatedAtDesc();
}
