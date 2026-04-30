package com.billing.subscription_billing.controller;
import com.billing.subscription_billing.model.Customer;
import com.billing.subscription_billing.repository.CustomerRepository;
import com.billing.subscription_billing.service.AiPredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    @Autowired private CustomerRepository customerRepo;
    @Autowired private AiPredictionService aiService;

    @GetMapping
    public List<Customer> getAll() {
        return customerRepo.findAll();
    }

    @GetMapping("/{id}")
    public Customer getById(@PathVariable Long id) {
        return customerRepo.findById(id).orElseThrow();
    }

    @PostMapping
    public Customer create(@RequestBody Customer customer) {
        customer.setStatus("ACTIVE");
        customer.setCreatedAt(LocalDateTime.now());
        return customerRepo.save(customer);
    }

    @PutMapping("/{id}")
    public Customer update(@PathVariable Long id, @RequestBody Customer updated) {
        Customer c = customerRepo.findById(id).orElseThrow();
        c.setName(updated.getName());
        c.setPhone(updated.getPhone());
        c.setStatus(updated.getStatus());
        return customerRepo.save(c);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Long id) {
        customerRepo.deleteById(id);
        return "Customer deleted";
    }

    // AI Churn Prediction endpoint
    @GetMapping("/{id}/predict-churn")
    public Map<String, Object> predictChurn(@PathVariable Long id) {
        return aiService.predictChurn(id);
    }
}