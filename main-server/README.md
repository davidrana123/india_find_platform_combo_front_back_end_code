# 🇮🇳 IndiaFind Backend API

> A powerful, scalable Node.js + Express + MongoDB backend for the IndiaFind Local Business Discovery Platform

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)

## ✨ Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Business Management**: Full CRUD operations for business listings
- **Review System**: User reviews with ratings and business responses
- **Lead Management**: Enquiry system for businesses
- **Payment Integration**: Ready for Razorpay integration (placeholder)
- **Search & Filter**: Advanced business search with multiple filters
- **Geolocation**: Location-based business search (ready for implementation)
- **File Upload**: Structure ready for Cloudinary integration
- **Security**: Helmet, CORS, rate limiting, input validation
- **Logging**: Custom logger with multiple levels
- **Error Handling**: Global error handler with proper status codes

## 🛠 Tech Stack

- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JWT + bcrypt
- **Validation**: Joi
- **Security**: Helmet, CORS, express-rate-limit
- **Logging**: Morgan + Custom Logger
- **Testing**: Jest + Supertest (setup ready)

## 📁 Project Structure

```
main-server/
├── src/
│   ├── config/           # Configuration files (DB, JWT, constants, logger)
│   ├── models/           # Mongoose models
│   ├── controllers/      # Route controllers
│   ├── routes/           # API routes
│   ├── middlewares/      # Custom middleware (auth, error, validation)
│   ├── utils/            # Utility functions (helpers, validation schemas, response)
│   ├── app.js           # Express app setup
│   └── server.js        # Server entry point
├── scripts/             # Utility scripts (seed data, migrations)
├── .github/workflows/   # CI/CD workflows (placeholder)
├── .env.example         # Environment variables template
├── package.json         # Dependencies and scripts
└── README.md           # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js v18 or higher
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd main-server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your MongoDB URI and other configuration

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Server should be running at**
   ```
   http://localhost:5000
   ```

### Available Scripts

- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm run seed` - Seed database with sample data
- `npm test` - Run tests
- `npm run lint` - Lint code

## 🔐 Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
API_VERSION=v1

# MongoDB Configuration
MONGO_URI=your_mongodb_connection_string

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# CORS Configuration
CLIENT_URL=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/auth/register` | Register new user | Public |
| POST | `/auth/login` | Login user | Public |
| GET | `/auth/me` | Get current user | Private |
| PUT | `/auth/me` | Update profile | Private |
| PUT | `/auth/change-password` | Change password | Private |
| POST | `/auth/logout` | Logout user | Private |

### Business Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/businesses` | Get all businesses (with filters) | Public |
| GET | `/businesses/:id` | Get single business | Public |
| GET | `/businesses/featured/list` | Get featured businesses | Public |
| POST | `/businesses` | Create business | Private (Business/Admin) |
| PUT | `/businesses/:id` | Update business | Private (Owner/Admin) |
| DELETE | `/businesses/:id` | Delete business | Private (Owner/Admin) |
| GET | `/businesses/my/listings` | Get my businesses | Private |

### Review Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/reviews/business/:businessId` | Get reviews for business | Public |
| POST | `/reviews/business/:businessId` | Create review | Private |
| GET | `/reviews/my` | Get my reviews | Private |
| PUT | `/reviews/:id` | Update review | Private (Owner) |
| DELETE | `/reviews/:id` | Delete review | Private (Owner/Admin) |
| PUT | `/reviews/:id/response` | Add business response | Private (Business Owner) |

### Lead Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/leads/business/:businessId` | Create lead | Public/Private |
| GET | `/leads/my` | Get my leads | Private (Business Owner) |
| GET | `/leads/stats` | Get lead statistics | Private (Business Owner) |
| GET | `/leads/:id` | Get single lead | Private (Owner) |
| PUT | `/leads/:id/status` | Update lead status | Private (Owner) |
| DELETE | `/leads/:id` | Delete lead | Private (Owner/Admin) |

### Payment Endpoints (Placeholder)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/payments/create` | Create payment order | Private |
| POST | `/payments/verify` | Verify payment | Private |
| GET | `/payments/history` | Get payment history | Private |
| GET | `/payments/:id` | Get single payment | Private |
| POST | `/payments/:id/refund` | Request refund | Private |

### Query Parameters for Business Search

```
GET /api/v1/businesses?search=tent&category=tent-house&city=jaipur&minRating=4&page=1&limit=10
```

Parameters:
- `search` - Search in name, description, services
- `category` - Filter by category
- `city` - Filter by city
- `state` - Filter by state
- `priceRange` - Filter by price range (₹, ₹₹, ₹₹₹, ₹₹₹₹)
- `minRating` - Minimum rating (0-5)
- `featured` - Show only featured (true/false)
- `verified` - Show only verified (true/false)
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 10, max: 100)
- `sortBy` - Sort field (rating, reviewsCount, createdAt, name)
- `sortOrder` - Sort order (asc, desc)

## 🧪 Testing

### Using Postman

1. Import the Postman collection from `src/tests/postman_collection.json`
2. Set environment variables (base URL, token)
3. Run tests

### Unit Tests (Coming Soon)

```bash
npm test
```

## 📦 Deployment

### Deploy to Render / Railway / Heroku

1. **Set environment variables** on your platform
2. **Connect your repository**
3. **Set build command**: `npm install`
4. **Set start command**: `npm start`
5. **Deploy!**

### Docker Deployment (Coming Soon)

```bash
docker build -t indiafind-backend .
docker run -p 5000:5000 indiafind-backend
```

## 🔮 Future Enhancements

- [ ] Razorpay payment integration
- [ ] Cloudinary image upload
- [ ] Firebase authentication
- [ ] Real-time notifications (Socket.io)
- [ ] Advanced analytics dashboard
- [ ] Email notifications (SendGrid/Nodemailer)
- [ ] SMS notifications (Twilio)
- [ ] Caching layer (Redis)
- [ ] API documentation (Swagger)
- [ ] CI/CD pipeline (GitHub Actions)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Team

**IndiaFind Team**

## 📞 Support

For support, email support@indiafind.com or join our Slack channel.

---

**Happy Coding! 🚀**
