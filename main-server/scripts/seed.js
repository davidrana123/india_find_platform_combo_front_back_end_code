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
    name: 'Demo User',
    email: 'demo@indiafind.com',
    phone: '9876543210',
    password: 'password',
    role: 'business',
  },
  {
    name: 'Demo User 2',
    email: 'demo2@indiafind.com',
    phone: '9876543211',
    password: 'password2',
    role: 'business',
  },
  {
    name: 'Demo User 3',
    email: 'demo3@indiafind.com',
    phone: '9876543212',
    password: 'password3',
    role: 'business',
  },
  {
    name: 'Owner Admin',
    email: 'du@indiafind.com',
    phone: '9876543213',
    password: 'du123456',
    role: 'admin',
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
      phone: '9876543210',
      email: 'demo@indiafind.com',
      whatsapp: '9876543210',
      website: 'https://royaltenthouse.com',
    },
    featured: true,
    verified: true,
    status: 'approved',
  },
  {
    name: 'Golden Events & Catering',
    category: 'caterers',
    description: 'Professional catering services for weddings, parties, and corporate events. Wide variety of cuisines available.',
    services: ['Wedding Catering', 'Corporate Events', 'Party Catering', 'Live Counters', 'Buffet Setup'],
    address: {
      street: '456 MG Road',
      area: 'Civil Lines',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302006',
    },
    priceRange: '₹₹',
    contactInfo: {
      phone: '9876543211',
      email: 'demo2@indiafind.com',
      whatsapp: '9876543211',
      website: 'https://goldenevents.com',
    },
    featured: false,
    verified: false,
    status: 'pending',
  },
  {
    name: 'Shubh Photography Studio',
    category: 'photographers',
    description: 'Capture your special moments with our professional photography services. Wedding, pre-wedding, and event photography.',
    services: ['Wedding Photography', 'Pre-Wedding Shoots', 'Event Coverage', 'Drone Photography', 'Candid Photography'],
    address: {
      street: '789 MI Road',
      area: 'C-Scheme',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302001',
    },
    priceRange: '₹₹₹',
    contactInfo: {
      phone: '9876543212',
      email: 'demo3@indiafind.com',
      whatsapp: '9876543212',
      website: 'https://shubhphotography.com',
    },
    featured: false,
    verified: true,
    status: 'pending',
  },
];

const sampleReviews = [
  {
    rating: 5,
    comment: 'Excellent service! They decorated our wedding beautifully. Highly recommended!',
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
    sampleBusinesses[0].ownerId = users[0]._id; // Demo User -> Royal Tent House
    sampleBusinesses[1].ownerId = users[1]._id; // Demo User 2 -> Golden Events
    sampleBusinesses[2].ownerId = users[2]._id; // Demo User 3 -> Shubh Photography

    // Create businesses
    console.log('🏢 Creating businesses...');
    const businesses = await Business.create(sampleBusinesses);
    console.log(`✅ Created ${businesses.length} businesses\n`);

    // Update users with businessId
    await User.findByIdAndUpdate(users[0]._id, { businessId: businesses[0]._id });
    await User.findByIdAndUpdate(users[1]._id, { businessId: businesses[1]._id });
    await User.findByIdAndUpdate(users[2]._id, { businessId: businesses[2]._id });

    // Create reviews
    console.log('⭐ Creating reviews...');
    sampleReviews[0].businessId = businesses[0]._id;
    sampleReviews[0].userId = users[0]._id;

    const reviews = await Review.create(sampleReviews);
    console.log(`✅ Created ${reviews.length} reviews\n`);

    // Create leads
    console.log('📋 Creating leads...');
    sampleLeads[0].businessId = businesses[0]._id;
    sampleLeads[0].userId = users[0]._id;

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
    console.log('Demo User 1:');
    console.log('  Username: demo');
    console.log('  Password: password\n');
    console.log('Demo User 2:');
    console.log('  Username: demo2');
    console.log('  Password: password2\n');
    console.log('Demo User 3:');
    console.log('  Username: demo3');
    console.log('  Password: password3\n');
    console.log('Owner/Admin:');
    console.log('  Username: du');
    console.log('  Password: du123456\n');
    console.log('================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed
seedData();
