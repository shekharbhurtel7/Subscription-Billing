from flask import Flask, jsonify, request
from flask_cors import CORS
from churn_model import predict_churn
from payment_model import predict_payment_failure

app = Flask(__name__)
CORS(app)

@app.route('/predict/churn', methods=['GET'])
def churn():
    customer_id = request.args.get('customerId', type=int)
    if not customer_id:
        return jsonify({'error': 'customerId is required'}), 400

    # In a real system, fetch real customer data from DB
    # For demo, we use mock data based on customerId
    sample_data = {
        'months_active': max(1, 12 - (customer_id % 10)),
        'total_payments': max(1, 10 - (customer_id % 5)),
        'failed_payments': customer_id % 4,
        'plan_price': [199, 499, 999, 1999][customer_id % 4],
        'support_tickets': customer_id % 6
    }

    probability = predict_churn(sample_data)

    return jsonify({
        'customerId': customer_id,
        'churn_probability': probability,
        'churn_risk': 'HIGH' if probability > 0.6 else ('MEDIUM' if probability > 0.3 else 'LOW'),
        'recommendation': (
            'Immediate intervention needed - offer discount or personal outreach'
            if probability > 0.6 else
            'Monitor closely - consider sending engagement email'
            if probability > 0.3 else
            'Customer is healthy - no action needed'
        )
    })


# ─────────────────────────────────────────
#  PAYMENT FAILURE PREDICTION
#  Called by Spring Boot: GET /predict/payment-failure?invoiceId=1
# ─────────────────────────────────────────
@app.route('/predict/payment-failure', methods=['GET'])
def payment_failure():
    invoice_id = request.args.get('invoiceId', type=int)
    if not invoice_id:
        return jsonify({'error': 'invoiceId is required'}), 400

    # Mock invoice data for demo
    sample_data = {
        'amount': [199, 499, 999, 1999, 2999][invoice_id % 5],
        'days_overdue': invoice_id % 8,
        'previous_failures': invoice_id % 3,
        'customer_tenure_months': max(1, 24 - (invoice_id % 12))
    }

    probability = predict_payment_failure(sample_data)

    return jsonify({
        'invoiceId': invoice_id,
        'failure_probability': probability,
        'failure_risk': 'HIGH' if probability > 0.6 else ('MEDIUM' if probability > 0.3 else 'LOW'),
        'recommendation': (
            'Retry with different payment method or contact customer immediately'
            if probability > 0.6 else
            'Send payment reminder notification'
            if probability > 0.3 else
            'Payment likely to succeed - no action needed'
        )
    })


# ─────────────────────────────────────────
#  HEALTH CHECK
# ─────────────────────────────────────────
@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'AI service is running', 'port': 5000})


@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'service': 'BillFlow AI Prediction Service',
        'endpoints': [
            'GET /health',
            'GET /predict/churn?customerId=1',
            'GET /predict/payment-failure?invoiceId=1'
        ]
    })


if __name__ == '__main__':
    print("=" * 50)
    print("  BillFlow AI Service starting on port 5000")
    print("  Test: http://localhost:5000/health")
    print("=" * 50)
    app.run(host='0.0.0.0', port=5000, debug=True)