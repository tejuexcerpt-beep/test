require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const User = require('../models/User');
const Category = require('../models/index').Category;
const { Role, Permission, Tenant } = require('../models');

const seed = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Create default tenant
  let tenant = await Tenant.findOne({ subdomain: 'main' });
  if (!tenant) {
    tenant = await Tenant.create({
      name: 'SMaRT Simulator Main',
      subdomain: 'main',
      plan: 'enterprise',
      status: 'active',
    });
    console.log('✅ Default tenant created');
  }

  // Create Super Admin
  const existingAdmin = await User.findOne({ email: 'admin@smartsimulator.com' });
  if (!existingAdmin) {
    await User.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin@smartsimulator.com',
      password: 'Admin@123456',
      role: 'super_admin',
      panel: 'admin',
      status: 'active',
      isVerified: true,
      isEmailVerified: true,
      tenantId: tenant._id,
    });
    console.log('✅ Super Admin created: admin@smartsimulator.com / Admin@123456');
  } else {
    console.log('ℹ️  Super Admin already exists');
  }

  // Seed semiconductor categories
  const categories = [
    { name: 'VLSI Design', icon: 'cpu', color: '#6366f1' },
    { name: 'Circuit Simulation', icon: 'activity', color: '#8b5cf6' },
    { name: 'PCB Design', icon: 'layout', color: '#ec4899' },
    { name: 'Embedded Systems', icon: 'hard-drive', color: '#f59e0b' },
    { name: 'FPGA Programming', icon: 'grid', color: '#10b981' },
    { name: 'Analog Electronics', icon: 'radio', color: '#06b6d4' },
    { name: 'Digital Electronics', icon: 'binary', color: '#3b82f6' },
    { name: 'Microcontroller Programming', icon: 'chip', color: '#ef4444' },
    { name: 'RTL Design', icon: 'code', color: '#a855f7' },
    { name: 'Signal Processing', icon: 'waveform', color: '#14b8a6' },
    { name: 'Power Electronics', icon: 'zap', color: '#f97316' },
    { name: 'Semiconductor Physics', icon: 'atom', color: '#84cc16' },
    { name: 'Chip Design', icon: 'box', color: '#6366f1' },
    { name: 'EDA Tools', icon: 'tool', color: '#8b5cf6' },
  ];

  for (const cat of categories) {
    const exists = await Category.findOne({ name: cat.name });
    if (!exists) {
      await Category.create({
        ...cat,
        slug: cat.name.toLowerCase().replace(/\s+/g, '-'),
        tenantId: tenant._id,
      });
    }
  }
  console.log(`✅ ${categories.length} semiconductor categories seeded`);

  // Seed default roles
  const roles = [
    { name: 'Content Manager', description: 'Manages course content', panel: 'sub-user' },
    { name: 'Student Support', description: 'Handles student queries', panel: 'sub-user' },
    { name: 'Finance Manager', description: 'Manages financial operations', panel: 'sub-user' },
  ];
  for (const r of roles) {
    const exists = await Role.findOne({ name: r.name });
    if (!exists) await Role.create(r);
  }
  console.log('✅ Default roles seeded');

  console.log('🎉 Seeding complete!');
  process.exit(0);
};

seed().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
