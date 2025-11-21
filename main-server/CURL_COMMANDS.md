# 🔧 cURL Commands Reference

Quick copy-paste cURL commands for testing APIs in terminal.

## 🔰 1. Health Check

```bash
curl http://localhost:5000/health
```

---

## 🔐 2. Authentication

### Register Business Owner
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Business Owner\",\"email\":\"business@example.com\",\"phone\":\"9876543211\",\"password\":\"password123\",\"role\":\"business\"}"
```

### Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"business@example.com\",\"password\":\"password123\"}"
```

**📝 Save the token from response!**

### Get Profile
```bash
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🏢 3. Business Operations

### Create Business
```bash
curl -X POST http://localhost:5000/api/v1/businesses \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Royal Tent House\",\"category\":\"tent-house\",\"description\":\"Premium tent services\",\"services\":[\"Tent Setup\",\"Decoration\"],\"address\":{\"city\":\"Jaipur\",\"state\":\"Rajasthan\"},\"priceRange\":\"₹₹₹\",\"contactInfo\":{\"phone\":\"9876543211\"}}"
```

**📝 Save the businessId from response!**

### Get All Businesses
```bash
curl http://localhost:5000/api/v1/businesses
```

### Search Businesses
```bash
curl "http://localhost:5000/api/v1/businesses?city=jaipur&category=tent-house&page=1&limit=10"
```

### Get Single Business
```bash
curl http://localhost:5000/api/v1/businesses/BUSINESS_ID_HERE
```

### Update Business
```bash
curl -X PUT http://localhost:5000/api/v1/businesses/BUSINESS_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Updated Business Name\",\"priceRange\":\"₹₹₹₹\"}"
```

---

## ⭐ 4. Reviews

### Add Review
```bash
curl -X POST http://localhost:5000/api/v1/reviews/business/BUSINESS_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"rating\":5,\"comment\":\"Excellent service!\"}"
```

### Get Reviews
```bash
curl http://localhost:5000/api/v1/reviews/business/BUSINESS_ID_HERE
```

### Get My Reviews
```bash
curl http://localhost:5000/api/v1/reviews/my \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 📨 5. Leads

### Submit Enquiry
```bash
curl -X POST http://localhost:5000/api/v1/leads/business/BUSINESS_ID_HERE \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Customer Name\",\"phone\":\"9876543215\",\"email\":\"customer@example.com\",\"message\":\"Need tent for wedding\",\"eventType\":\"wedding\",\"guestCount\":500}"
```

### Get My Leads (Business Owner)
```bash
curl http://localhost:5000/api/v1/leads/my \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Lead Stats
```bash
curl http://localhost:5000/api/v1/leads/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 💡 Windows PowerShell Version

If curl doesn't work in PowerShell, use:

### Health Check
```powershell
Invoke-WebRequest -Uri "http://localhost:5000/health" | Select-Object -Expand Content
```

### Register
```powershell
$body = @{
    name = "Business Owner"
    email = "business@example.com"
    phone = "9876543211"
    password = "password123"
    role = "business"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/v1/auth/register" -Method POST -Body $body -ContentType "application/json" | Select-Object -Expand Content
```

### Login
```powershell
$body = @{
    email = "business@example.com"
    password = "password123"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/v1/auth/login" -Method POST -Body $body -ContentType "application/json" | Select-Object -Expand Content
```

---

## ✅ Recommendation

**Use Postman or Thunder Client instead of cURL for easier testing!**

Import the collection:
- File: `IndiaFind-API-Collection.postman_collection.json`
- All variables auto-managed
- Better visualization
- Easier to test

---

## 📖 Full Documentation

See: `TESTING_GUIDE.md` for complete step-by-step instructions
