package com.billing.subscription_billing.controller;

import com.billing.subscription_billing.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired private AuthService authService;

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody Map<String, String> body) {
        String token = authService.login(body.get("username"), body.get("password"));
        return Map.of("token", token);
    }

    @PostMapping("/register")
    public String register(@RequestBody Map<String, String> body) {
        authService.register(body.get("username"), body.get("password"), body.get("role"));
        return "User registered successfully";
    }
}