package com.billing.subscription_billing.controller;

import com.billing.subscription_billing.model.Subscription;
import com.billing.subscription_billing.service.SubscriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    @Autowired private SubscriptionService subscriptionService;

    @PostMapping
    public Subscription create(@RequestBody Subscription sub) {
        return subscriptionService.createSubscription(sub);
    }

    @GetMapping
    public List<Subscription> getAll() {
        return subscriptionService.getAllSubscriptions();
    }

    @PutMapping("/{id}/cancel")
    public Subscription cancel(@PathVariable Long id) {
        return subscriptionService.cancelSubscription(id);
    }
}