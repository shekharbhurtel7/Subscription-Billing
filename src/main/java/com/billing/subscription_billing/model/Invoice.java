package com.billing.subscription_billing.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "invoices")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "subscription_id")
    private Subscription subscription;

    private Double amount;
    private String status;       // PENDING, PAID, FAILED, OVERDUE
    private LocalDate issueDate;
    private LocalDate dueDate;
    private String invoiceNumber;
}
