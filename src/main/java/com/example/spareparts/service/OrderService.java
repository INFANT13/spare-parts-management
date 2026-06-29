package com.example.spareparts.service;

import com.example.spareparts.model.Order;
import com.example.spareparts.model.OrderItem;
import com.example.spareparts.model.SparePart;
import com.example.spareparts.repository.OrderRepository;
import com.example.spareparts.repository.SparePartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final SparePartRepository sparePartRepository;

    @Autowired
    public OrderService(OrderRepository orderRepository, SparePartRepository sparePartRepository) {
        this.orderRepository = orderRepository;
        this.sparePartRepository = sparePartRepository;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc();
    }

    public Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }

    @Transactional
    public Order createOrder(Order order) {
        order.setOrderDate(LocalDateTime.now());
        BigDecimal total = BigDecimal.ZERO;

        if (order.getOrderItems() == null || order.getOrderItems().isEmpty()) {
            throw new IllegalArgumentException("Order must contain at least one item.");
        }

        for (OrderItem item : order.getOrderItems()) {
            if (item.getSparePart() == null || item.getSparePart().getId() == null) {
                throw new IllegalArgumentException("Invalid spare part references in order items.");
            }

            SparePart part = sparePartRepository.findById(item.getSparePart().getId())
                    .orElseThrow(() -> new RuntimeException("Spare Part not found with id: " + item.getSparePart().getId()));

            if (part.getStockQuantity() < item.getQuantity()) {
                throw new IllegalArgumentException("Insufficient stock for part: " + part.getName() +
                        ". Available: " + part.getStockQuantity() + ", Requested: " + item.getQuantity());
            }

            // Deduct Stock
            part.setStockQuantity(part.getStockQuantity() - item.getQuantity());
            sparePartRepository.save(part);

            // Populate OrderItem fields
            item.setSparePart(part);
            item.setUnitPrice(part.getPrice());
            item.setSubtotal(part.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            item.setOrder(order);

            total = total.add(item.getSubtotal());
        }

        order.setTotalAmount(total);
        return orderRepository.save(order);
    }

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        long totalParts = sparePartRepository.count();
        long lowStockParts = sparePartRepository.findLowStockParts().size();
        long totalOrders = orderRepository.count();

        List<Order> orders = orderRepository.findAll();
        BigDecimal totalRevenue = orders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        stats.put("totalParts", totalParts);
        stats.put("lowStockParts", lowStockParts);
        stats.put("totalOrders", totalOrders);
        stats.put("totalRevenue", totalRevenue);
        
        return stats;
    }
}
