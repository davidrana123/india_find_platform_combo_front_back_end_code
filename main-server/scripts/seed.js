import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../src/config/db.js';
import User from '../src/models/user.model.js';
import Business from '../src/models/business.model.js';
import Review from '../src/models/review.model.js';
import Lead from '../src/models/lead.model.js';

// Load environment variables
dotenv.config();

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@indiafind.com',
    phone: '9876543210',
    password: 'admin123',
    role: 'admin',
  },
  {
    name: 'Raj Tent House',
    email: 'raj@tenthouse.com',
    phone: '9876543211',
    password: 'password123',
    role: 'business',
  },
  {
    name: 'Shalini Caterers',
    email: 'shalini@caterers.com',
    phone: '9876543212',
    password: 'password123',
    role: 'business',
  },
  {
    name: 'John Customer',
    email: 'john@customer.com',
    phone: '9876543213',
    password: 'password123',
    role: 'user',
  },
];

const sampleBusinesses = [
  {
    name: 'Royal Tent House',
    category: 'tent-house',
    description: 'Premium tent and event decoration services for all occasions. We provide complete setup with chairs, tables, lighting, and stage decoration.',
    services: ['Tent Setup', 'Stage Decoration', 'Chairs & Tables', 'Lighting', 'Sound System'],
    address: {
      street: '123 Main Road',
      area: 'Vaishali Nagar',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302021',
    },
    priceRange: '₹₹₹',
    contactInfo: {
      phone: '9876543211',
      email: 'raj@tenthouse.com',
      whatsapp: '9876543211',
      website: 'https://royaltenthouse.com',
    },
    featured: true,
    verified: true,
    status: 'approved',
  },
  {
    name: 'Shalini Caterers & Decorators',
    category: 'caterers',
    description: 'Professional catering services with a wide variety of cuisines. We specialize in traditional Rajasthani, North Indian, and South Indian dishes.',
    services: ['Veg Catering', 'Non-Veg Catering', 'Live Counters', 'Desserts', 'Welcome Drinks'],
    address: {
      street: '456 Park Street',
      area: 'Malviya Nagar',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302017',
    },
    priceRange: '₹₹',
    contactInfo: {
      phone: '9876543212',
      email: 'shalini@caterers.com',
      whatsapp: '9876543212',
    },
    featured: true,
    verified: true,
    status: 'approved',
  },
  {
    name: 'Dream Wedding Photographers',
    category: 'photographers',
    description: 'Capturing your special moments with artistic photography and cinematic videography.',
    services: ['Wedding Photography', 'Pre-Wedding Shoot', 'Candid Photography', 'Drone Shots', 'Album Design'],
    address: {
      street: '789 Commercial Complex',
      area: 'C-Scheme',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302001',
    },
    priceRange: '₹₹₹₹',
    contactInfo: {
      phone: '9876543214',
      email: 'info@dreamwedding.com',
      whatsapp: '9876543214',
      website: 'https://dreamwedding.com',
    },
    featured: false,
    verified: true,
    status: 'approved',
  },
];

const sampleReviews = [
  {
    rating: 5,
    comment: 'Excellent service! They decorated our wedding beautifully. Highly recommended!',
  },
  {
    rating: 4,
    comment: 'Good food quality and presentation. Staff was professional and courteous.',
  },
];

const sampleLeads = [
  {
    name: 'Priya Sharma',
    phone: '9876543215',
    email: 'priya@example.com',
    message: 'I need tent decoration for my sister\'s wedding on 15th December. Guest count is around 500.',
    eventType: 'wedding',
    guestCount: 500,
    budget: '1-2 lakhs',
    status: 'new',
  },
];

// Seed function
const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Connect to database
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Business.deleteMany({});
    await Review.deleteMany({});
    await Lead.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Create users
    console.log('👥 Creating users...');
    const users = await User.create(sampleUsers);
    console.log(`✅ Created ${users.length} users\n`);

    // Assign business owners
    sampleBusinesses[0].ownerId = users[1]._id; // Raj Tent House
    sampleBusinesses[1].ownerId = users[2]._id; // Shalini Caterers
    sampleBusinesses[2].ownerId = users[1]._id; // Dream Wedding (Raj)

    // Create businesses
    console.log('🏢 Creating businesses...');
    const businesses = await Business.create(sampleBusinesses);
    console.log(`✅ Created ${businesses.length} businesses\n`);

    // Update users with businessId
    await User.findByIdAndUpdate(users[1]._id, { businessId: businesses[0]._id });
    await User.findByIdAndUpdate(users[2]._id, { businessId: businesses[1]._id });

    // Create reviews
    console.log('⭐ Creating reviews...');
    sampleReviews[0].businessId = businesses[0]._id;
    sampleReviews[0].userId = users[3]._id; // John Customer
    sampleReviews[1].businessId = businesses[1]._id;
    sampleReviews[1].userId = users[3]._id;

    const reviews = await Review.create(sampleReviews);
    console.log(`✅ Created ${reviews.length} reviews\n`);

    // Create leads
    console.log('📋 Creating leads...');
    sampleLeads[0].businessId = businesses[0]._id;
    sampleLeads[0].userId = users[3]._id;

    const leads = await Lead.create(sampleLeads);
    console.log(`✅ Created ${leads.length} leads\n`);

    console.log('================================================');
    console.log('✅ Database seeded successfully!\n');
    console.log('📊 Summary:');
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Businesses: ${businesses.length}`);
    console.log(`   - Reviews: ${reviews.length}`);
    console.log(`   - Leads: ${leads.length}`);
    console.log('================================================\n');
    console.log('🔐 Sample Login Credentials:\n');
    console.log('Admin:');
    console.log('  Email: admin@indiafind.com');
    console.log('  Password: admin123\n');
    console.log('Business Owner (Raj):');
    console.log('  Email: raj@tenthouse.com');
    console.log('  Password: password123\n');
    console.log('Customer:');
    console.log('  Email: john@customer.com');
    console.log('  Password: password123\n');
    console.log('================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed
seedData();
