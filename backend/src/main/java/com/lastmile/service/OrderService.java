package com.lastmile.service;

import com.lastmile.model.Order;
import com.lastmile.repository.OrderRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    public Order createOrder(Order order) {
        return orderRepository.save(order);
    }

    public Order updateOrder(Long id, Order updatedOrder) {
        Order existing = getOrderById(id);

        existing.setOrderNumber(updatedOrder.getOrderNumber());
        existing.setCustomer(updatedOrder.getCustomer());
        existing.setPickupAddress(updatedOrder.getPickupAddress());
        existing.setDropAddress(updatedOrder.getDropAddress());
        existing.setPickupZone(updatedOrder.getPickupZone());
        existing.setDropZone(updatedOrder.getDropZone());
        existing.setOrderType(updatedOrder.getOrderType());
        existing.setPaymentType(updatedOrder.getPaymentType());
        existing.setWeight(updatedOrder.getWeight());
        existing.setAgent(updatedOrder.getAgent());
        existing.setStatus(updatedOrder.getStatus());
        existing.setValue(updatedOrder.getValue());

        return orderRepository.save(existing);
    }

    public void deleteOrder(Long id) {
    orderRepository.deleteById(id);
}

public void deleteOrderByNumber(String orderNumber) {
    Order order = orderRepository.findByOrderNumber(orderNumber)
            .orElseThrow(() -> new RuntimeException("Order not found"));

    orderRepository.delete(order);
}
}