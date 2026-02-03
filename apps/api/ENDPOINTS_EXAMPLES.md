# 🚀 API Endpoints - Examples with cURL

Complete collection of cURL examples to test all endpoints.

## 📝 Setup

```bash
# Set base URL
export API_URL="http://localhost:4000/api"

# After login, set token
export TOKEN="your-jwt-token-here"
```

---

## 🔐 Authentication

### Login

```bash
# Login as admin
curl -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@yoteinvito.test",
    "password": "demo1234"
  }'

# Response:
# {
#   "success": true,
#   "data": {
#     "token": "eyJhbGc...",
#     "user": {
#       "id": "...",
#       "email": "admin@yoteinvito.test",
#       "firstName": "Admin",
#       "lastName": "Sistema",
#       "role": "ADMIN"
#     }
#   }
# }
```

```bash
# Login as productora
curl -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "productora@yoteinvito.test",
    "password": "demo1234"
  }'
```

```bash
# Login as scanner
curl -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "scanner@yoteinvito.test",
    "password": "demo1234"
  }'
```

```bash
# Login as user
curl -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@yoteinvito.test",
    "password": "demo1234"
  }'
```

### Get Current User

```bash
curl -X GET "$API_URL/auth/me" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🎉 Events

### Get Public Events

```bash
# Get all public events
curl -X GET "$API_URL/events/public"

# With filters
curl -X GET "$API_URL/events/public?city=Buenos%20Aires&page=1&limit=10"
```

### Get Single Public Event

```bash
curl -X GET "$API_URL/events/{eventId}/public"

# Example with real ID from seed data
curl -X GET "$API_URL/events/cln1234567890/public"
```

### Get Events (Authenticated - by role)

```bash
# Admin sees all events
curl -X GET "$API_URL/events" \
  -H "Authorization: Bearer $TOKEN"

# Productora sees only their events
curl -X GET "$API_URL/events" \
  -H "Authorization: Bearer $TOKEN"

# With filters
curl -X GET "$API_URL/events?isActive=true&isPublished=true" \
  -H "Authorization: Bearer $TOKEN"
```

### Create Event (PRODUCTORA or ADMIN)

```bash
curl -X POST "$API_URL/events" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi Evento de Prueba",
    "description": "Descripción del evento",
    "venue": "Mi Venue",
    "address": "Calle Falsa 123",
    "city": "Buenos Aires",
    "province": "CABA",
    "country": "Argentina",
    "startDate": "2026-12-31T20:00:00.000Z",
    "endDate": "2027-01-01T04:00:00.000Z",
    "capacity": 500,
    "minAge": 18
  }'
```

### Approve Event (ADMIN only)

```bash
curl -X POST "$API_URL/events/{eventId}/approve" \
  -H "Authorization: Bearer $TOKEN"
```

### Pause Event (ADMIN only)

```bash
curl -X POST "$API_URL/events/{eventId}/pause" \
  -H "Authorization: Bearer $TOKEN"
```

### Cancel Event (ADMIN only)

```bash
curl -X POST "$API_URL/events/{eventId}/cancel" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Motivo de cancelación"
  }'
```

---

## 🛒 Purchase / Stock

### Create Stock Hold

```bash
curl -X POST "$API_URL/purchase/hold" \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "cln1234567890",
    "tandaId": "cln9876543210",
    "quantity": 2
  }'

# Response:
# {
#   "success": true,
#   "data": {
#     "holdId": "...",
#     "orderId": "...",
#     "orderNumber": "ORD-...",
#     "expiresAt": "2026-02-03T12:15:00.000Z",
#     "quantity": 2,
#     "total": 16000,
#     "currency": "ARS"
#   }
# }
```

### Release Stock Hold

```bash
curl -X POST "$API_URL/purchase/release" \
  -H "Content-Type: application/json" \
  -d '{
    "holdId": "cln_hold_id"
  }'
```

### Create Order from Hold

```bash
curl -X POST "$API_URL/purchase/create-order" \
  -H "Content-Type: application/json" \
  -d '{
    "holdId": "cln_hold_id",
    "buyerData": {
      "firstName": "Juan",
      "lastName": "Pérez",
      "email": "juan.perez@example.com",
      "dni": "12345678",
      "phone": "+5491112345678"
    }
  }'

# Response includes order and generated tickets
```

---

## 💳 Payments (STUB)

### Create Payment

```bash
# Create payment with MercadoPago
curl -X POST "$API_URL/payments/mercadopago/create" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "cln_order_id"
  }'

# Response:
# {
#   "success": true,
#   "data": {
#     "payment": { ... },
#     "redirectUrl": "http://localhost:4000/api/payments/mercadopago/return?orderId=...&paymentId=...",
#     "message": "STUB: Use redirectUrl with ?status=approved or ?status=failed for testing"
#   }
# }

# Create payment with Getnet
curl -X POST "$API_URL/payments/getnet/create" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "cln_order_id"
  }'
```

### Test Payment Return (STUB)

```bash
# Simulate approved payment
curl -X GET "$API_URL/payments/mercadopago/return?orderId=cln_order_id&paymentId=cln_payment_id&status=approved"

# Simulate failed payment
curl -X GET "$API_URL/payments/mercadopago/return?orderId=cln_order_id&paymentId=cln_payment_id&status=failed"

# Opens in browser with HTML response
```

---

## 🎫 Tickets

### Get All Tickets (ADMIN or PRODUCTORA)

```bash
# Get all tickets
curl -X GET "$API_URL/tickets" \
  -H "Authorization: Bearer $TOKEN"

# With filters
curl -X GET "$API_URL/tickets?status=ACTIVO&eventId=cln1234567890" \
  -H "Authorization: Bearer $TOKEN"
```

### Revoke Ticket

```bash
curl -X POST "$API_URL/tickets/{ticketId}/revoke" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reason": "Ticket revocado por fraude"
  }'
```

---

## 📱 Scanner

### Validate Ticket (ATOMIC TRANSACTION)

```bash
# Validate by QR data
curl -X POST "$API_URL/scanner/validate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "qrData": "event_id:tanda_id:order_id:timestamp:index",
    "location": "Puerta Principal"
  }'

# Validate by ticket ID
curl -X POST "$API_URL/scanner/validate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ticketId": "cln_ticket_id",
    "location": "Puerta VIP"
  }'

# Success response:
# {
#   "success": true,
#   "data": {
#     "code": "TKT-...",
#     "holderName": "Juan Pérez",
#     "holderDni": "12345678",
#     "event": "Fiesta Electrónica 2026",
#     "tanda": "VIP",
#     "validatedAt": "2026-02-03T12:00:00.000Z"
#   }
# }

# Error responses:
# - already_used: Ticket already validated
# - revoked: Ticket has been revoked
# - blocked: Ticket is blocked
# - not_active: Ticket is not active
# - invalid: Ticket not found
```

### Search Tickets

```bash
# Search by DNI
curl -X GET "$API_URL/scanner/search?dni=12345678" \
  -H "Authorization: Bearer $TOKEN"

# Search by name
curl -X GET "$API_URL/scanner/search?name=Juan" \
  -H "Authorization: Bearer $TOKEN"

# Search by email
curl -X GET "$API_URL/scanner/search?email=juan@example.com" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Scan History

```bash
curl -X GET "$API_URL/scanner/history/{eventId}" \
  -H "Authorization: Bearer $TOKEN"

# With limit
curl -X GET "$API_URL/scanner/history/{eventId}?limit=50" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🔄 Resale

### List Ticket for Resale

```bash
curl -X POST "$API_URL/resale/list" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ticketId": "cln_ticket_id",
    "price": 12000,
    "expiresAt": "2026-12-30T00:00:00.000Z"
  }'
```

### Get Available Listings

```bash
# Get all listings
curl -X GET "$API_URL/resale/listings"

# Filter by event
curl -X GET "$API_URL/resale/listings?eventId=cln_event_id"
```

### Buy Resale Listing

```bash
curl -X POST "$API_URL/resale/buy" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "listingId": "cln_listing_id",
    "buyerData": {
      "firstName": "María",
      "lastName": "González",
      "email": "maria@example.com",
      "dni": "87654321"
    }
  }'

# Atomically transfers ticket ownership
```

### Cancel Listing

```bash
curl -X POST "$API_URL/resale/cancel/{listingId}" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🔗 Ledger

### Verify Chain Integrity

```bash
# Verify entire ledger
curl -X GET "$API_URL/ledger/verify" \
  -H "Authorization: Bearer $TOKEN"

# Verify specific event
curl -X GET "$API_URL/ledger/verify?eventId=cln_event_id" \
  -H "Authorization: Bearer $TOKEN"

# Verify specific ticket
curl -X GET "$API_URL/ledger/verify?ticketId=cln_ticket_id" \
  -H "Authorization: Bearer $TOKEN"

# Response:
# {
#   "success": true,
#   "data": {
#     "success": true,
#     "message": "All entries verified successfully",
#     "totalEntries": 120,
#     "verified": 120,
#     "failed": 0
#   }
# }
```

### Get Ticket History

```bash
curl -X GET "$API_URL/ledger/ticket/{ticketId}" \
  -H "Authorization: Bearer $TOKEN"

# Returns chronological list of all actions on ticket:
# - ticket_created
# - ticket_activated
# - ticket_validated
# - ticket_transferred
# - ticket_revoked
```

### Get Event History

```bash
curl -X GET "$API_URL/ledger/event/{eventId}" \
  -H "Authorization: Bearer $TOKEN"

# With limit
curl -X GET "$API_URL/ledger/event/{eventId}?limit=100" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Ledger Statistics

```bash
# All events
curl -X GET "$API_URL/ledger/stats" \
  -H "Authorization: Bearer $TOKEN"

# Specific event
curl -X GET "$API_URL/ledger/stats?eventId=cln_event_id" \
  -H "Authorization: Bearer $TOKEN"

# Response:
# {
#   "total": 250,
#   "verified": 250,
#   "unverified": 0,
#   "byType": [
#     { "entryType": "ticket_created", "_count": 90 },
#     { "entryType": "ticket_activated", "_count": 80 },
#     { "entryType": "ticket_validated", "_count": 45 }
#   ],
#   "recent": [ ... ]
# }
```

---

## 🏥 Health Check

```bash
curl -X GET "http://localhost:4000/health"

# Response:
# {
#   "success": true,
#   "status": "ok",
#   "message": "API is running",
#   "timestamp": "2026-02-03T12:00:00.000Z",
#   "version": "1.0.0",
#   "environment": "development"
# }
```

---

## 🔄 Complete Purchase Flow Example

```bash
# 1. Login as user
TOKEN=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@yoteinvito.test","password":"demo1234"}' \
  | jq -r '.data.token')

# 2. Get public events
EVENT_ID=$(curl -s -X GET "$API_URL/events/public?limit=1" \
  | jq -r '.data[0].id')

TANDA_ID=$(curl -s -X GET "$API_URL/events/$EVENT_ID/public" \
  | jq -r '.data.tandas[0].id')

# 3. Hold stock
HOLD_RESPONSE=$(curl -s -X POST "$API_URL/purchase/hold" \
  -H "Content-Type: application/json" \
  -d "{\"eventId\":\"$EVENT_ID\",\"tandaId\":\"$TANDA_ID\",\"quantity\":2}")

HOLD_ID=$(echo $HOLD_RESPONSE | jq -r '.data.holdId')
ORDER_ID=$(echo $HOLD_RESPONSE | jq -r '.data.orderId')

echo "Hold created: $HOLD_ID"
echo "Order: $ORDER_ID"

# 4. Create order
curl -X POST "$API_URL/purchase/create-order" \
  -H "Content-Type: application/json" \
  -d "{
    \"holdId\": \"$HOLD_ID\",
    \"buyerData\": {
      \"firstName\": \"Test\",
      \"lastName\": \"User\",
      \"email\": \"test@example.com\",
      \"dni\": \"99999999\"
    }
  }"

# 5. Create payment
PAYMENT_RESPONSE=$(curl -s -X POST "$API_URL/payments/mercadopago/create" \
  -H "Content-Type: application/json" \
  -d "{\"orderId\":\"$ORDER_ID\"}")

PAYMENT_ID=$(echo $PAYMENT_RESPONSE | jq -r '.data.payment.id')
REDIRECT_URL=$(echo $PAYMENT_RESPONSE | jq -r '.data.redirectUrl')

echo "Payment created: $PAYMENT_ID"
echo "Test approval: $REDIRECT_URL&status=approved"
echo "Test failure: $REDIRECT_URL&status=failed"

# 6. Simulate payment approval (open in browser)
curl "$REDIRECT_URL&status=approved"

# 7. Verify tickets are now ACTIVO
curl -X GET "$API_URL/tickets?status=ACTIVO" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🔐 Role-Based Access Examples

### ADMIN

```bash
# Login as admin
TOKEN=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@yoteinvito.test","password":"demo1234"}' \
  | jq -r '.data.token')

# Can do everything:
# - See all events
# - Approve/pause/cancel events
# - See all tickets
# - Revoke tickets
# - View ledger
# - Verify chain
```

### PRODUCTORA

```bash
# Login as productora
TOKEN=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"productora@yoteinvito.test","password":"demo1234"}' \
  | jq -r '.data.token')

# Can:
# - Create events
# - See only their events
# - See tickets for their events
# - Revoke tickets for their events
# - View ledger for their events
```

### SCANNER

```bash
# Login as scanner
TOKEN=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"scanner@yoteinvito.test","password":"demo1234"}' \
  | jq -r '.data.token')

# Can:
# - Validate tickets
# - Search tickets
```

### USER

```bash
# Login as user
TOKEN=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@yoteinvito.test","password":"demo1234"}' \
  | jq -r '.data.token')

# Can:
# - View public events
# - Hold stock
# - Create orders
# - List tickets for resale
# - Buy resale listings
```

---

## 📊 Testing Rate Limits

```bash
# Test login rate limit (5 requests per 15 minutes)
for i in {1..10}; do
  curl -X POST "$API_URL/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"wrong"}' &
done
wait

# Test scanner rate limit (60 requests per minute)
for i in {1..100}; do
  curl -X POST "$API_URL/scanner/validate" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"ticketId":"invalid"}' &
done
wait
```

---

## 🛠️ Troubleshooting

### Check if server is running

```bash
curl http://localhost:4000/health
```

### Verify token is valid

```bash
curl -X GET "$API_URL/auth/me" \
  -H "Authorization: Bearer $TOKEN"
```

### Get detailed error

```bash
curl -v -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"wrong@email.com","password":"wrong"}'
```

---

**Pro Tips:**

1. Use `jq` to parse JSON responses: `curl ... | jq`
2. Save tokens to environment variables for reuse
3. Use Postman/Insomnia for easier testing
4. Check server logs for detailed errors: `pnpm dev`
5. Use `--fail` flag to fail on HTTP errors: `curl --fail ...`

**Common Status Codes:**

- `200 OK` - Success
- `201 Created` - Resource created
- `400 Bad Request` - Validation error
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error
