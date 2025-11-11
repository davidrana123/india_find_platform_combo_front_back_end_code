# 🧩 Local Business Discovery Platform

A comprehensive React-based platform for discovering and managing local businesses, built with Redux Toolkit for state management.

## 🚀 Project Status

**Core Architecture: ✅ COMPLETE**
- ✅ Redux Store with 8 slices (auth, ui, search, businesses, reviews, dashboard, admin, payments)
- ✅ Redux Selectors with memoization
- ✅ Mock data for businesses, reviews, and categories
- ✅ React Router setup with all routes
- ✅ Common reusable components (Header, Footer, Toast, Modal, Loader)
- ✅ Home Page with search, categories, and featured businesses

**Pages Status:**
- ✅ HomePage - Fully functional
- 🚧 SearchResults - Placeholder (needs Redux integration)
- 🚧 BusinessDetail - Placeholder (needs implementation)
- 🚧 BusinessRegistration - Placeholder (multi-step form needed)
- 🚧 Login - Placeholder (OTP mock needed)
- 🚧 Dashboard - Placeholder (tabs for profile, analytics, leads, subscription)
- 🚧 AdminPanel - Placeholder (pending businesses management)
- 🚧 PaymentPage - Placeholder (subscription plans & mock payment)

## 📦 Tech Stack

- **React 18** - UI Library
- **Redux Toolkit** - State Management
- **React Router DOM** - Navigation
- **Plain CSS** - Styling (modular, no framework)
- **Vite** - Build tool

## 🗂️ Project Structure

```
quick-response/
├── src/
│   ├── components/
│   │   └── common/
│   │       ├── Header.jsx/css
│   │       ├── Footer.jsx/css
│   │       ├── Toast.jsx/css
│   │       ├── Modal.jsx/css
│   │       └── Loader.jsx/css
│   ├── pages/
│   │   ├── HomePage.jsx/css ✅
│   │   ├── SearchResults.jsx 🚧
│   │   ├── BusinessDetail.jsx 🚧
│   │   ├── BusinessRegistration.jsx 🚧
│   │   ├── Login.jsx 🚧
│   │   ├── Dashboard.jsx 🚧
│   │   ├── AdminPanel.jsx 🚧
│   │   └── PaymentPage.jsx 🚧
│   ├── store/
│   │   ├── store.js (main config)
│   │   ├── authSlice.js ✅
│   │   ├── uiSlice.js ✅
│   │   ├── searchSlice.js ✅
│   │   ├── businessesSlice.js ✅
│   │   ├── reviewsSlice.js ✅
│   │   ├── dashboardSlice.js ✅
│   │   ├── adminSlice.js ✅
│   │   ├── paymentsSlice.js ✅
│   │   └── selectors.js ✅
│   ├── data/
│   │   └── mockData.js ✅
│   ├── styles/
│   │   └── global.css
│   ├── App.jsx ✅
│   └── main.jsx ✅
```

## 🎯 Redux State Architecture

### Complete State Shape
```javascript
{
  auth: {
    user: { id, phone, name },
    isAuthenticated: boolean,
    role: 'user' | 'business' | 'admin',
    otpSent: boolean,
    phone: string
  },
  ui: {
    loading: boolean,
    modal: { isOpen, type, data },
    toast: { show, message, type },
    theme: 'light' | 'dark'
  },
  search: {
    query: string,
    location: string,
    category: string,
    filters: { rating, openNow, distance, priceRange },
    sortBy: 'rating' | 'distance' | 'popularity',
    results: Business[]
  },
  businesses: {
    list: Business[],
    selectedBusiness: Business,
    categories: string[]
  },
  reviews: {
    byBusinessId: { [businessId]: Review[] }
  },
  dashboard: {
    analytics: { views, clicks, rating },
    leads: Lead[]
  },
  admin: {
    pendingBusinesses: Business[]
  },
  payments: {
    plan: string,
    status: 'idle' | 'pending' | 'success' | 'failed',
    history: Payment[],
    plans: Plan[]
  }
}
```

## 🔧 Installation & Setup

1. **Navigate to project:**
```bash
cd "c:\Personal Project\quick-response"
```

2. **Install dependencies** (already done):
```bash
npm install
```

3. **Start development server:**
```bash
npm run dev
```

4. **Open browser:**
Visit `http://localhost:5173`

## 📝 Implementation Guide

### 🚧 Remaining Tasks

#### 1. SearchResults Page
**File:** `src/pages/SearchResults.jsx`

**What to implement:**
- Filter sidebar (rating, openNow, distance, priceRange)
- Business cards grid
- Sorting dropdown
- Use `selectFilteredBusinesses` selector
- Dispatch `setFilter`, `setSort` actions
- Mock map component showing business locations

**Redux Actions Needed:**
```javascript
dispatch(setFilter({ filterName: 'rating', value: 4 }));
dispatch(setSort('rating'));
```

#### 2. BusinessDetail Page
**File:** `src/pages/BusinessDetail.jsx`

**What to implement:**
- Get business by ID from URL params
- Display images, info, services, hours
- Reviews section with add/edit/delete
- Related businesses (same category)
- Contact buttons (increment clicks)
- Dispatch `incrementViews` on mount

**Redux Actions:**
```javascript
dispatch(setSelectedBusiness(id));
dispatch(addReview({ businessId, userId, rating, comment }));
dispatch(incrementClicks(id));
```

#### 3. BusinessRegistration Page
**File:** `src/pages/BusinessRegistration.jsx`

**What to implement:**
- Multi-step form (5 steps):
  1. Basic Info (name, owner, phone)
  2. Category + Address
  3. Services & Pricing
  4. Images (preview)
  5. Confirmation
- Progress indicator
- Form validation
- Dispatch `addBusiness` on submit

**Redux Action:**
```javascript
dispatch(addBusiness({
  name, owner, phone, category, address,
  description, services, images, priceRange
}));
```

#### 4. Login Page
**File:** `src/pages/Login.jsx`

**What to implement:**
- Phone number input
- OTP input (mock - use '1234' as valid OTP)
- Dispatch `sendOtpMock` and `verifyOtpMock`
- Redirect to dashboard on success
- Show toast on success/failure

**Redux Actions:**
```javascript
dispatch(sendOtpMock(phone));
dispatch(verifyOtpMock({ otp: '1234', phone }));
dispatch(showToast({ message: 'Login successful', type: 'success' }));
```

#### 5. Dashboard Page
**File:** `src/pages/Dashboard.jsx`

**What to implement:**
- Tabs: Profile, Analytics, Leads, Subscription
- Profile tab: Edit business info
- Analytics: Show views, clicks, rating
- Leads: Table with customer enquiries
- Subscription: Current plan, recharge button

**Redux Actions:**
```javascript
dispatch(updateBusiness({ id, updatedData }));
dispatch(setAnalytics({ views, clicks, rating }));
dispatch(addLead({ name, phone, message }));
```

#### 6. AdminPanel Page
**File:** `src/pages/AdminPanel.jsx`

**What to implement:**
- Table of pending businesses (not verified)
- Approve/Reject buttons
- Filter by category
- View details modal
- Use `selectPendingBusinesses` selector

**Redux Actions:**
```javascript
dispatch(approveBusiness(id));
dispatch(rejectBusiness(id));
dispatch(updateBusiness({ id, updatedData: { verified: true } }));
```

#### 7. PaymentPage
**File:** `src/pages/PaymentPage.jsx`

**What to implement:**
- Display subscription plans from Redux
- Select plan
- Mock Razorpay button
- Show payment confirmation
- Add to history

**Redux Actions:**
```javascript
dispatch(startPayment('Premium'));
setTimeout(() => {
  dispatch(completePaymentMock({ 
    success: true, 
    data: { businessId, plan: 'Premium', amount: 999 }
  }));
}, 2000);
```

## 🎨 Styling Guidelines

- All CSS files are modular (component.css for each component)
- Use BEM naming convention
- Colors:
  - Primary: #3b82f6 (blue)
  - Success: #10b981 (green)
  - Danger: #ef4444 (red)
  - Warning: #f59e0b (orange)
  - Gray: #6b7280

## 🧪 Testing the App

### Test Data Available:
- 6 mock businesses in different categories
- Mock reviews for some businesses
- Mock leads
- Categories: Tent House, Caterers, Decorators, Photographers, DJ Services, Makeup Artists

### Test Scenarios:
1. **Search:** Enter "tent" or "catering" in home page search
2. **Category:** Click on any category card
3. **Featured:** Click on any featured business card
4. **Login:** Use OTP '1234' for mock login
5. **Add Business:** Fill registration form
6. **Reviews:** Add/edit/delete reviews on business page

## 📊 Redux Dev Tools

The app is configured with Redux DevTools. Install the browser extension to inspect state changes in real-time.

## 🔄 Data Flow Example

```
User clicks category → dispatch(setCategory('Caterers')) →
Navigate to /search → SearchResults reads from Redux →
Filters businesses by category → Displays results
```

## 🚀 Next Steps

1. Implement remaining page components
2. Add form validation
3. Add loading states
4. Add error handling
5. Add responsive design improvements
6. Add animations/transitions
7. Connect to real backend API (replace mock data)

## 📞 Mock Data Usage

All data is pre-loaded in Redux from `src/data/mockData.js`. To add more businesses:

```javascript
// In mockData.js
export const mockBusinesses = [
  ...existingBusinesses,
  {
    id: 'b_007',
    name: 'Your Business',
    // ... other fields
  }
];
```

## 🎯 Key Features Implemented

✅ Redux single source of truth
✅ Memoized selectors for performance
✅ Toast notifications
✅ Modal system
✅ Loading states
✅ Responsive header/footer
✅ Search functionality
✅ Category filtering
✅ Featured businesses
✅ Mock authentication

## 📄 License

MIT

---

**Built with React + Redux Toolkit + CSS**
