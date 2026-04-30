package com.billing.subscription_billing.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "invoice_id")
    private Invoice invoice;

    private Double amount;
    private String status;         // SUCCESS, FAILED, PENDING
    private String paymentMethod;  // CARD, UPI, NETBANKING
    private LocalDateTime paidAt;
    private String transactionId;
}
