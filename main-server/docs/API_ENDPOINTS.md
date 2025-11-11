# API_ENDPOINTS.md

## 🔗 Complete API Endpoints Reference

### Base URL
```
Development: http://localhost:5000/api/v1
Production: https://your-domain.com/api/v1
```

---

## 🔐 Authentication Endpoints

### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "password123",
  "role": "user" // optional: user | business | admin
}
```

### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com", // OR "phone": "9876543210"
  "password": "password123"
}
```

### Get Current User
```http
GET /api/v1/auth/me
Authorization: Bearer <token>
```

### Update Profile
```http
PUT /api/v1/auth/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "phone": "9876543211"
}
```

### Change Password
```http
PUT /api/v1/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "password123",
  "newPassword": "newpassword123"
}
```

---

## 🏢 Business Endpoints

### Get All Businesses (with filters)
```http
GET /api/v1/businesses?search=tent&category=tent-house&city=jaipur&minRating=4&page=1&limit=10&sortBy=rating&sortOrder=desc
```

### Get Single Business
```http
GET /api/v1/businesses/:id
```

### Get Featured Businesses
```http
GET /api/v1/businesses/featured/list?limit=6
```

### Create Business
```http
POST /api/v1/businesses
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Royal Tent House",
  "category": "tent-house",
  "description": "Premium tent services...",
  "services": ["Tent Setup", "Decoration"],
  "address": {
    "street": "123 Main Road",
    "area": "Vaishali Nagar",
    "city": "Jaipur",
    "state": "Rajasthan",
    "pincode": "302021"
  },
  "priceRange": "₹₹₹",
  "contactInfo": {
    "phone": "9876543210",
    "email": "info@business.com",
    "whatsapp": "9876543210"
  }
}
```

### Update Business
```http
PUT /api/v1/businesses/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Business Name",
  "description": "Updated description..."
}
```

### Get My Businesses
```http
GET /api/v1/businesses/my/listings
Authorization: Bearer <token>
```

---

## ⭐ Review Endpoints

### Get Reviews for Business
```http
GET /api/v1/reviews/business/:businessId
```

### Create Review
```http
POST /api/v1/reviews/business/:businessId
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5,
  "comment": "Excellent service!"
}
```

### Get My Reviews
```http
GET /api/v1/reviews/my
Authorization: Bearer <token>
```

### Update Review
```http
PUT /api/v1/reviews/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 4,
  "comment": "Updated comment"
}
```

### Delete Review
```http
DELETE /api/v1/reviews/:id
Authorization: Bearer <token>
```

---

## 📋 Lead Endpoints

### Submit Enquiry
```http
POST /api/v1/leads/business/:businessId
Content-Type: application/json

{
  "name": "Customer Name",
  "phone": "9876543210",
  "email": "customer@example.com",
  "message": "I need your services for...",
  "eventType": "wedding",
  "eventDate": "2024-12-15",
  "guestCount": 500,
  "budget": "1-2 lakhs"
}
```

### Get My Leads (Business Owner)
```http
GET /api/v1/leads/my?status=new&page=1&limit=10
Authorization: Bearer <token>
```

### Get Lead Statistics
```http
GET /api/v1/leads/stats
Authorization: Bearer <token>
```

### Update Lead Status
```http
PUT /api/v1/leads/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "contacted",
  "note": "Called customer, will follow up"
}
```

---

## 💳 Payment Endpoints (Placeholder)

### Create Payment Order
```http
POST /api/v1/payments/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "businessId": "business_id_here",
  "plan": "premium",
  "duration": 30,
  "amount": 999
}
```

### Verify Payment
```http
POST /api/v1/payments/verify
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "order_id",
  "paymentId": "payment_id",
  "signature": "signature"
}
```

### Get Payment History
```http
GET /api/v1/payments/history
Authorization: Bearer <token>
```

---

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data here
  }
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Data fetched successfully",
  "data": {
    "businesses": [...]
  },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message here"
}
```

---

## 🔑 Status Codes

- `200` - OK
- `201` - Created
- `204` - No Content
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `500` - Internal Server Error
