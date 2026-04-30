package com.billing.subscription_billing.service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.Map;

@Service
public class AiPredictionService {

    @Value("${ai.service.url}")
    private String aiServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    public Map<String, Object> predictChurn(Long customerId) {
        String url = aiServiceUrl + "/predict/churn?customerId=" + customerId;
        return restTemplate.getForObject(url, Map.class);
    }

    public Map<String, Object> predictPaymentFailure(Long invoiceId) {
        String url = aiServiceUrl + "/predict/payment-failure?invoiceId=" + invoiceId;
        return restTemplate.getForObject(url, Map.class);
    }
}