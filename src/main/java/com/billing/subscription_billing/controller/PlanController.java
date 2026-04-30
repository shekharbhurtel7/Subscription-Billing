package com.billing.subscription_billing.controller;

import com.billing.subscription_billing.model.Plan;
import com.billing.subscription_billing.repository.PlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/plans")
public class PlanController {

    @Autowired
    private PlanRepository planRepo;

    @GetMapping
    public List<Plan> getAll() {
        return planRepo.findAll();
    }

    @GetMapping("/{id}")
    public Plan getById(@PathVariable Long id) {
        return planRepo.findById(id).orElseThrow();
    }

    @PostMapping
    public Plan create(@RequestBody Plan plan) {
        if (plan.getIsActive() == null) plan.setIsActive(true);
        return planRepo.save(plan);
    }

    @PutMapping("/{id}")
    public Plan update(@PathVariable Long id, @RequestBody Plan updated) {
        Plan p = planRepo.findById(id).orElseThrow();
        p.setName(updated.getName());
        p.setPrice(updated.getPrice());
        p.setBillingCycle(updated.getBillingCycle());
        p.setFeatures(updated.getFeatures());
        p.setIsActive(updated.getIsActive());
        return planRepo.save(p);
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Long id) {
        planRepo.deleteById(id);
        return "Plan deleted";
    }
}