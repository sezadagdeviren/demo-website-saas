#!/bin/bash

API_URL="http://localhost:4000/api/v1"

# 1. Login as Admin
echo "Getting Admin Token..."
LOGIN_RESP=$(curl -s -X POST "${API_URL}/admin/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@demosaas.local",
    "password": "password" 
  }')
# Trying "password" as password, if fails will try others.

TOKEN=$(echo $LOGIN_RESP | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo "❌ First login attempt failed. Trying '123456'..."
    LOGIN_RESP=$(curl -s -X POST "${API_URL}/admin/login" \
      -H "Content-Type: application/json" \
      -d '{
        "email": "admin@demosaas.local",
        "password": "123456" 
      }')
    TOKEN=$(echo $LOGIN_RESP | grep -o '"token":"[^"]*' | cut -d'"' -f4)
fi

if [ -z "$TOKEN" ]; then
    echo "❌ Admin Login Failed completely."
    echo "Response: $LOGIN_RESP"
    exit 1
fi

echo "✅ Admin Logged In!"

# 2. Fetch Orders
echo "Fetching Orders from Admin API..."
ORDERS_RESP=$(curl -s -X GET "${API_URL}/admin/orders" \
  -H "Authorization: Bearer $TOKEN")

# Check if our new payment ID is in the list
NEW_PAYMENT_ID="cmixsj8nl000a3pqg2qvckhb2"

if [[ $ORDERS_RESP == *"$NEW_PAYMENT_ID"* ]]; then
    echo "✅ SUCCESS! The new payment ID ($NEW_PAYMENT_ID) was found in the Admin API response."
    # Optional: Print the specific order details using grep or simple parsing
    # echo $ORDERS_RESP | jq ... (if jq installed)
else
    echo "❌ New payment not found in admin response."
    echo "Response Preview: ${ORDERS_RESP:0:200}..."
fi
