package com.billing.subscription_billing.repository;

import com.billing.subscription_billing.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

}
