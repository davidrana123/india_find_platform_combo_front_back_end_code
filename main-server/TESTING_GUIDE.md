# 🧪 API Testing Guide - Postman / Thunder Client

## 📥 How to Import Collection

### For Postman:
1. Open Postman
2. Click **Import** button (top left)
3. Select file: `IndiaFind-API-Collection.postman_collection.json`
4. Click **Import**
5. Collection will appear in left sidebar

### For Thunder Client (VS Code):
1. Open Thunder Client in VS Code (click icon in sidebar)
2. Go to **Collections** tab
3. Click **Menu** (three dots) → **Import**
4. Select: `IndiaFind-API-Collection.postman_collection.json`
5. Done!

---

## ⚡ Quick Test Flow (Step by Step)

### 🔰 Step 1: Verify Server is Running
**Request:** Health Check
```
GET http://localhost:5000/health
```
✅ Expected: 200 OK with server info

---

### 🔐 Step 2: Register & Login

#### 2.1 Register Business Owner
**Request:** Register Business Owner
```
POST http://localhost:5000/api/v1/auth/register
Body: {
  "name": "Business Owner",
  "email": "business@example.com",
  "phone": "9876543211",
  "password": "password123",
  "role": "business"
}
```
✅ Expected: 201 Created
📝 **IMPORTANT:** Copy the `token` from response!
🎯 Token will auto-save to collection variable

#### 2.2 Login (Alternative)
**Request:** Login with Email
```
POST http://localhost:5000/api/v1/auth/login
Body: {
  "email": "business@example.com",
  "password": "password123"
}
```
✅ Expected: 200 OK with token
🎯 Token auto-saves for next requests

---

### 👤 Step 3: Test Profile

#### 3.1 Get My Profile
**Request:** Get My Profile
```
GET http://localhost:5000/api/v1/auth/me
Headers: Authorization: Bearer {YOUR_TOKEN}
```
✅ Expected: 200 OK with user data

---

### 🏢 Step 4: Create Business

**Request:** Create Business
```
POST http://localhost:5000/api/v1/businesses
Headers: Authorization: Bearer {YOUR_TOKEN}
Body: {
  "name": "Royal Tent House",
  "category": "tent-house",
  "description": "Premium tent services...",
  "services": ["Tent Setup", "Decoration"],
  "address": {
    "city": "Jaipur",
    "state": "Rajasthan"
  },
  "priceRange": "₹₹₹",
  "contactInfo": {
    "phone": "9876543211"
  }
}
```
✅ Expected: 201 Created
📝 **businessId** auto-saves!

---

### 📋 Step 5: Test Business Operations

#### 5.1 Get All Businesses
**Request:** Get All Businesses
```
GET http://localhost:5000/api/v1/businesses
```
✅ Expected: 200 OK with list of businesses

#### 5.2 Get My Business
**Request:** Get My Businesses
```
GET http://localhost:5000/api/v1/businesses/my/listings
Headers: Authorization: Bearer {YOUR_TOKEN}
```
✅ Expected: 200 OK with your businesses

#### 5.3 Search with Filters
**Request:** Search Businesses with Filters
```
GET http://localhost:5000/api/v1/businesses?city=jaipur&category=tent-house
```
✅ Expected: 200 OK with filtered results

#### 5.4 Update Business
**Request:** Update Business
```
PUT http://localhost:5000/api/v1/businesses/{businessId}
Headers: Authorization: Bearer {YOUR_TOKEN}
Body: {
  "name": "Royal Tent House - Updated",
  "priceRange": "₹₹₹₹"
}
```
✅ Expected: 200 OK

---

### ⭐ Step 6: Test Reviews

#### 6.1 Register Regular User (for review)
**Request:** Register User
```
POST http://localhost:5000/api/v1/auth/register
Body: {
  "name": "Test User",
  "email": "testuser@example.com",
  "phone": "9876543210",
  "password": "password123",
  "role": "user"
}
```
✅ Login with this user to add review

#### 6.2 Add Review
**Request:** Create Review
```
POST http://localhost:5000/api/v1/reviews/business/{businessId}
Headers: Authorization: Bearer {YOUR_TOKEN}
Body: {
  "rating": 5,
  "comment": "Excellent service!"
}
```
✅ Expected: 201 Created
📝 **reviewId** auto-saves!

#### 6.3 Get Reviews
**Request:** Get Reviews for Business
```
GET http://localhost:5000/api/v1/reviews/business/{businessId}
```
✅ Expected: 200 OK with reviews list

#### 6.4 Update Review
**Request:** Update Review
```
PUT http://localhost:5000/api/v1/reviews/{reviewId}
Headers: Authorization: Bearer {YOUR_TOKEN}
Body: {
  "rating": 4,
  "comment": "Updated comment"
}
```
✅ Expected: 200 OK

---

### 📨 Step 7: Test Leads

#### 7.1 Submit Enquiry (No login required)
**Request:** Submit Lead
```
POST http://localhost:5000/api/v1/leads/business/{businessId}
Body: {
  "name": "Priya Sharma",
  "phone": "9876543215",
  "email": "priya@example.com",
  "message": "Need tent for wedding",
  "eventType": "wedding",
  "guestCount": 500
}
```
✅ Expected: 201 Created
📝 **leadId** auto-saves!

#### 7.2 Get My Leads (Login as business owner first)
**Request:** Get My Leads
```
GET http://localhost:5000/api/v1/leads/my
Headers: Authorization: Bearer {BUSINESS_OWNER_TOKEN}
```
✅ Expected: 200 OK with leads

#### 7.3 Update Lead Status
**Request:** Update Lead Status
```
PUT http://localhost:5000/api/v1/leads/{leadId}/status
Headers: Authorization: Bearer {BUSINESS_OWNER_TOKEN}
Body: {
  "status": "contacted",
  "note": "Called customer"
}
```
✅ Expected: 200 OK

#### 7.4 Get Lead Stats
**Request:** Get Lead Statistics
```
GET http://localhost:5000/api/v1/leads/stats
Headers: Authorization: Bearer {BUSINESS_OWNER_TOKEN}
```
✅ Expected: 200 OK with statistics

---

### 💳 Step 8: Test Payments (Mock)

#### 8.1 Create Payment Order
**Request:** Create Payment Order
```
POST http://localhost:5000/api/v1/payments/create
Headers: Authorization: Bearer {YOUR_TOKEN}
Body: {
  "businessId": "{businessId}",
  "plan": "premium",
  "duration": 30,
  "amount": 999
}
```
✅ Expected: 201 Created (Mock)

#### 8.2 Verify Payment
**Request:** Verify Payment
```
POST http://localhost:5000/api/v1/payments/verify
Headers: Authorization: Bearer {YOUR_TOKEN}
Body: {
  "orderId": "{orderId}",
  "paymentId": "mock_123",
  "signature": "mock_sig"
}
```
✅ Expected: 200 OK (Mock)

---

## 🎯 Complete Test Sequence

### Sequence A: Business Owner Flow
1. ✅ Register as business owner
2. ✅ Login & get token
3. ✅ Create business
4. ✅ Get my businesses
5. ✅ Update business
6. ✅ View leads

### Sequence B: Customer Flow
1. ✅ Register as user
2. ✅ Login & get token
3. ✅ Browse businesses
4. ✅ Submit enquiry
5. ✅ Add review
6. ✅ View my reviews

### Sequence C: Admin/Testing Flow
1. ✅ Search businesses with filters
2. ✅ Get featured businesses
3. ✅ View business details
4. ✅ View reviews for business

---

## 🔧 Variables in Collection

The collection uses these variables (auto-managed):
- `baseUrl` = http://localhost:5000/api/v1
- `authToken` = JWT token (auto-saved on login)
- `businessId` = Created business ID (auto-saved)
- `reviewId` = Created review ID (auto-saved)
- `leadId` = Created lead ID (auto-saved)
- `paymentId` = Payment ID (auto-saved)
- `orderId` = Order ID (auto-saved)

---

## 📝 Manual Testing Checklist

### Authentication ✅
- [ ] Register user
- [ ] Register business owner
- [ ] Login with email
- [ ] Login with phone
- [ ] Get profile
- [ ] Update profile
- [ ] Change password
- [ ] Logout

### Business ✅
- [ ] Create business
- [ ] Get all businesses
- [ ] Search with filters
- [ ] Get featured businesses
- [ ] Get single business
- [ ] Get my businesses
- [ ] Update business
- [ ] Delete business (optional)

### Reviews ✅
- [ ] Add review
- [ ] Get reviews for business
- [ ] Get my reviews
- [ ] Update review
- [ ] Add business response
- [ ] Delete review (optional)

### Leads ✅
- [ ] Submit enquiry
- [ ] Get my leads
- [ ] Get lead stats
- [ ] Get single lead
- [ ] Update lead status
- [ ] Delete lead (optional)

### Payments ✅
- [ ] Create payment order
- [ ] Verify payment
- [ ] Get payment history
- [ ] Get single payment
- [ ] Request refund (optional)

---

## 💡 Pro Tips

1. **Auto-save tokens:** Collection automatically saves JWT tokens from login/register responses

2. **Auto-save IDs:** businessId, reviewId, leadId auto-save for next requests

3. **Use sequence:** Follow the test flow order for best results

4. **Check responses:** Look for 200/201 status codes and success messages

5. **Validation errors:** If you get 422, check your request body format

6. **Auth errors:** If you get 401, make sure token is valid and not expired

7. **Permission errors:** If you get 403, check if user has correct role

---

## 🚀 Quick Commands

### Start Server (if not running)
```bash
cd C:\Personal Project\main-server
npm run dev
```

### Seed Database (for sample data)
```bash
npm run seed
```

### Test Health
```bash
curl http://localhost:5000/health
```

---

## 🆘 Troubleshooting

**❌ Cannot connect to server**
→ Make sure server is running on port 5000

**❌ 401 Unauthorized**
→ Check if token is valid, re-login if expired

**❌ 403 Forbidden**
→ Check if user has permission for this action

**❌ 422 Validation Error**
→ Check request body format and required fields

**❌ 404 Not Found**
→ Check if resource ID exists (businessId, reviewId, etc.)

**❌ 409 Conflict**
→ Resource already exists (e.g., duplicate email/phone)

---

## ✅ Expected Results Summary

| Operation | Status | Response |
|-----------|--------|----------|
| Health Check | 200 | Server info |
| Register | 201 | User + token |
| Login | 200 | User + token |
| Create Business | 201 | Business object |
| Get Businesses | 200 | Array of businesses |
| Add Review | 201 | Review object |
| Submit Lead | 201 | Lead object |
| Create Payment | 201 | Payment order (mock) |

---

**Ready to test! 🎉**

Import the collection and start with "Health Check" → "Register" → "Login" → "Create Business"
