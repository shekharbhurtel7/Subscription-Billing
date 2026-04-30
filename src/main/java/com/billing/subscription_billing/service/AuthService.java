package com.billing.subscription_billing.service;

import com.billing.subscription_billing.model.User;
import com.billing.subscription_billing.repository.UserRepository;
import com.billing.subscription_billing.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private BCryptPasswordEncoder encoder;

    public String login(String username, String password) {

        User user = userRepository.findByUsernameIgnoreCase(username.trim())
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));

        if (!encoder.matches(password.trim(), user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        return jwtUtil.generateToken(user.getUsername());
    }

    public User register(String username, String password, String role) {

        User user = new User();
        user.setUsername(username.trim());
        user.setPassword(encoder.encode(password.trim())); // 🔥 critical
        user.setRole(role);

        return userRepository.save(user);
    }
}