package com.billing.subscription_billing.service;

import com.billing.subscription_billing.model.*;
import com.billing.subscription_billing.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class SubscriptionService {

    @Autowired private SubscriptionRepository subscriptionRepo;
    @Autowired private InvoiceRepository invoiceRepo;

    public Subscription createSubscription(Subscription sub) {
        sub.setStartDate(LocalDate.now());
        sub.setStatus("ACTIVE");
        // Set next billing date based on plan cycle
        if (sub.getPlan().getBillingCycle().equals("MONTHLY")) {
            sub.setNextBillingDate(LocalDate.now().plusMonths(1));
        } else {
            sub.setNextBillingDate(LocalDate.now().plusYears(1));
        }
        Subscription saved = subscriptionRepo.save(sub);
        generateInvoice(saved); // Auto-generate first invoice
        return saved;
    }

    private void generateInvoice(Subscription sub) {
        Invoice invoice = new Invoice();
        invoice.setSubscription(sub);
        invoice.setAmount(sub.getPlan().getPrice());
        invoice.setStatus("PENDING");
        invoice.setIssueDate(LocalDate.now());
        invoice.setDueDate(LocalDate.now().plusDays(7));
        invoice.setInvoiceNumber("INV-" + System.currentTimeMillis());
        invoiceRepo.save(invoice);
    }

    public List<Subscription> getAllSubscriptions() {
        return subscriptionRepo.findAll();
    }

    public Subscription cancelSubscription(Long id) {
        Subscription sub = subscriptionRepo.findById(id).orElseThrow();
        sub.setStatus("CANCELLED");
        sub.setEndDate(LocalDate.now());
        return subscriptionRepo.save(sub);
    }
}