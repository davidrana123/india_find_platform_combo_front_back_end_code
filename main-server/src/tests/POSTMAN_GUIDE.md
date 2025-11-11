# IndiaFind Backend API - Postman Collection

This file will contain the Postman collection for testing the API.

## How to Use

1. Install Postman (https://www.postman.com/downloads/)
2. Import this collection
3. Set up environment variables:
   - `baseUrl`: http://localhost:5000/api/v1
   - `token`: (will be set automatically after login)

## Test Flow

### 1. Authentication
- Register a new user
- Login
- Get current user profile

### 2. Business Operations
- Create a business
- Get all businesses
- Get single business
- Update business
- Delete business

### 3. Reviews
- Add review to business
- Get reviews
- Update review
- Delete review

### 4. Leads
- Submit enquiry
- Get my leads (as business owner)
- Update lead status

### 5. Payments (Mock)
- Create payment order
- Verify payment
- Get payment history

## Postman Collection JSON

```json
{
  "info": {
    "name": "IndiaFind API",
    "description": "Complete API collection for IndiaFind backend",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{token}}",
        "type": "string"
      }
    ]
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Test User\",\n  \"email\": \"test@example.com\",\n  \"phone\": \"9876543210\",\n  \"password\": \"password123\",\n  \"role\": \"user\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/auth/register",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "register"]
            }
          }
        },
        {
          "name": "Login",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "const response = pm.response.json();",
                  "if (response.data && response.data.token) {",
                  "    pm.environment.set('token', response.data.token);",
                  "}"
                ],
                "type": "text/javascript"
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"password123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "{{baseUrl}}/auth/login",
              "host": ["{{baseUrl}}"],
              "path": ["auth", "login"]
            }
          }
        }
      ]
    }
  ]
}
```

## Note

Full Postman collection will be created once all endpoints are tested.
For now, use the examples above to create your own requests in Postman.

### Quick Start Commands

```bash
# Test health endpoint
curl http://localhost:5000/health

# Register user
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","phone":"9876543210","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```
