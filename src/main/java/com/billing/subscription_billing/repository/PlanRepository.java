package com.billing.subscription_billing.repository;
import com.billing.subscription_billing.model.Plan;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlanRepository extends JpaRepository<Plan, Long> {

}
