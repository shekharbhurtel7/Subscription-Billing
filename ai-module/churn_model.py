import numpy as np
from sklearn.ensemble import RandomForestClassifier

# ─────────────────────────────────────────
# Training Data (Synthetic)
# Features: [months_active, total_payments, failed_payments, plan_price, support_tickets]
# Label: 1 = churned, 0 = not churned
# ─────────────────────────────────────────
X_train = np.array([
    # Churned customers (high support tickets, short tenure, many failures)
    [2,  3,  2, 199,  8],
    [1,  2,  2, 99,  10],
    [3,  4,  3, 299,  6],
    [4,  5,  4, 199,  9],
    [2,  2,  3, 99,   7],
    [5,  6,  3, 299,  8],
    [3,  3,  4, 199, 11],
    [1,  1,  1, 99,  12],
    [6,  7,  4, 399,  7],
    [4,  4,  3, 199,  9],

    # Not churned (long tenure, low failures, low support tickets)
    [12, 24, 0, 999,  1],
    [18, 36, 1, 499,  2],
    [24, 48, 0, 999,  0],
    [36, 72, 0, 1999, 1],
    [15, 30, 1, 499,  2],
    [20, 40, 0, 999,  1],
    [30, 60, 1, 1999, 0],
    [14, 28, 0, 499,  3],
    [22, 44, 1, 999,  2],
    [25, 50, 0, 1999, 1],
])

y_train = np.array([1,1,1,1,1,1,1,1,1,1, 0,0,0,0,0,0,0,0,0,0])

# Train model
model = RandomForestClassifier(n_estimators=200, random_state=42, max_depth=10)
model.fit(X_train, y_train)

print("✅ Churn model trained successfully")


def predict_churn(data: dict) -> float:
    """
    Predict churn probability for a customer.

    Args:
        data: dict with keys:
            - months_active (int)
            - total_payments (int)
            - failed_payments (int)
            - plan_price (float)
            - support_tickets (int)

    Returns:
        float: probability of churn (0.0 to 1.0)
    """
    features = np.array([[
        data['months_active'],
        data['total_payments'],
        data['failed_payments'],
        data['plan_price'],
        data['support_tickets']
    ]])

    probability = model.predict_proba(features)[0][1]
    return round(float(probability), 3)