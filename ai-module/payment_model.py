import numpy as np
from sklearn.ensemble import GradientBoostingClassifier

# ─────────────────────────────────────────
# Training Data (Synthetic)
# Features: [amount, days_overdue, previous_failures, customer_tenure_months]
# Label: 1 = payment failed, 0 = payment succeeded
# ─────────────────────────────────────────
X_train = np.array([
    # Failed payments (high amount, overdue, previous failures, new customer)
    [2000, 10, 3, 2],
    [1500,  7, 2, 3],
    [999,   5, 2, 4],
    [2999, 15, 4, 1],
    [1999,  8, 3, 2],
    [2500, 12, 3, 3],
    [1800,  6, 2, 2],
    [3000, 20, 4, 1],
    [1200,  9, 3, 4],
    [2200, 11, 2, 2],

    # Successful payments (lower amount, not overdue, no failures, long tenure)
    [499,  0, 0, 24],
    [199,  0, 0, 36],
    [999,  0, 1, 12],
    [299,  0, 0, 48],
    [499,  0, 0, 18],
    [699,  1, 0, 20],
    [399,  0, 1, 30],
    [249,  0, 0, 42],
    [599,  0, 0, 15],
    [799,  2, 1, 24],
])

y_train = np.array([1,1,1,1,1,1,1,1,1,1, 0,0,0,0,0,0,0,0,0,0])

# Train model
model = GradientBoostingClassifier(n_estimators=200, random_state=42, max_depth=5)
model.fit(X_train, y_train)

print("✅ Payment failure model trained successfully")


def predict_payment_failure(data: dict) -> float:
    """
    Predict payment failure probability for an invoice.

    Args:
        data: dict with keys:
            - amount (float)
            - days_overdue (int)
            - previous_failures (int)
            - customer_tenure_months (int)

    Returns:
        float: probability of failure (0.0 to 1.0)
    """
    features = np.array([[
        data['amount'],
        data['days_overdue'],
        data['previous_failures'],
        data['customer_tenure_months']
    ]])

    probability = model.predict_proba(features)[0][1]
    return round(float(probability), 3)