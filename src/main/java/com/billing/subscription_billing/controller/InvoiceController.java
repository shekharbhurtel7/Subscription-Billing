package com.billing.subscription_billing.controller;

import com.billing.subscription_billing.model.Invoice;
import com.billing.subscription_billing.repository.InvoiceRepository;
import com.billing.subscription_billing.service.AiPredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    @Autowired private InvoiceRepository invoiceRepo;
    @Autowired private AiPredictionService aiService;

    @GetMapping
    public List<Invoice> getAll() { return invoiceRepo.findAll(); }

    @GetMapping("/{id}/predict-failure")
    public Map<String, Object> predictFailure(@PathVariable Long id) {
        return aiService.predictPaymentFailure(id);
    }

    @PutMapping("/{id}/mark-paid")
    public Invoice markPaid(@PathVariable Long id) {
        Invoice invoice = invoiceRepo.findById(id).orElseThrow();
        invoice.setStatus("PAID");
        return invoiceRepo.save(invoice);
    }
}