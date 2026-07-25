require('dotenv').config();
const connectDB = require('./db');
const { Campaign, Segment, EmailTemplate } = require('../models/Marketing');

const seed = async () => {
  await connectDB();
  console.log('🌱 Seeding Marketing data...');

  // ── Segments ────────────────────────────────────────────────────────────────
  const segmentData = [
    { name: 'All Customers',  description: 'Every registered user in the system',         count: 4820, color: '#6366f1' },
    { name: 'Hot Leads',      description: 'Leads with high purchase intent',              count: 312,  color: '#ef4444' },
    { name: 'Warm Leads',     description: 'Leads who have shown moderate interest',       count: 875,  color: '#f97316' },
    { name: 'Cold Leads',     description: 'Leads with low engagement',                    count: 1540, color: '#64748b' },
    { name: 'Trial Users',    description: 'Users currently on a free trial',              count: 230,  color: '#8b5cf6' },
    { name: 'Paid Students',  description: 'Students who have completed a purchase',       count: 1863, color: '#10b981' },
  ];

  let seededSeg = 0;
  for (const s of segmentData) {
    const exists = await Segment.findOne({ name: s.name });
    if (!exists) { await Segment.create(s); seededSeg++; }
  }
  console.log(`✅ ${seededSeg} new segments seeded (${segmentData.length - seededSeg} already existed)`);

  // ── Email Templates ──────────────────────────────────────────────────────────
  const templateData = [
    {
      name: 'Welcome Email',
      subject: 'Welcome to SMaRT Simulator!',
      body: 'Hi {{firstName}},\n\nWelcome aboard! Start your learning journey today.\n\nBest,\nThe SMaRT Team',
      type: 'email',
    },
    {
      name: 'Course Launch Announcement',
      subject: 'New Course Available: {{courseName}}',
      body: 'Hi {{firstName}},\n\nWe just launched a new course you might love: {{courseName}}.\n\nEnroll now and save 20% with code LAUNCH20.\n\nCheers,\nSMaRT Simulator',
      type: 'email',
    },
    {
      name: 'Follow-Up Lead SMS',
      subject: 'Quick follow-up',
      body: 'Hi {{firstName}}, just checking in! Your free trial expires in 2 days. Upgrade now to keep access. Reply STOP to unsubscribe.',
      type: 'sms',
    },
    {
      name: 'Re-engagement Campaign',
      subject: "We miss you, {{firstName}}!",
      body: "Hi {{firstName}},\n\nWe noticed you haven't logged in for a while. Come back and pick up where you left off — your progress is saved.\n\nUse code COMEBACK30 for 30% off any course.\n\nSMaRT Simulator",
      type: 'email',
    },
    {
      name: 'Certificate Congratulations',
      subject: 'Congrats on completing {{courseName}}!',
      body: 'Hi {{firstName}},\n\nCongratulations on completing {{courseName}}! Your certificate is ready to download.\n\nSMaRT Simulator',
      type: 'email',
    },
  ];

  let seededTpl = 0;
  for (const t of templateData) {
    const exists = await EmailTemplate.findOne({ name: t.name });
    if (!exists) { await EmailTemplate.create(t); seededTpl++; }
  }
  console.log(`✅ ${seededTpl} new templates seeded (${templateData.length - seededTpl} already existed)`);

  // ── Campaigns ────────────────────────────────────────────────────────────────
  const campaignData = [
    {
      name: 'July VLSI Launch',
      type: 'email',
      status: 'active',
      subject: 'New VLSI Course is Live!',
      senderName: 'SMaRT Simulator',
      senderEmail: 'noreply@smartsimulator.com',
      targetSegment: 'All Customers',
      budget: 5000,
      description: 'Announcing the new VLSI Design fundamentals course to our full user base.',
      audienceCount: 4820,
      sentCount: 4612,
      openedCount: 1752,
      clickedCount: 438,
    },
    {
      name: 'Hot Lead Nurture — Q3',
      type: 'email',
      status: 'active',
      subject: 'Ready to enroll? Your seat is waiting.',
      senderName: 'Sales Team',
      senderEmail: 'sales@smartsimulator.com',
      targetSegment: 'Hot Leads',
      budget: 1500,
      description: 'Targeted drip sequence for hot leads to push them toward conversion.',
      audienceCount: 312,
      sentCount: 298,
      openedCount: 187,
      clickedCount: 94,
    },
    {
      name: 'Re-engagement — Cold Leads',
      type: 'sms',
      status: 'paused',
      subject: 'Come back!',
      senderName: 'SMaRT Simulator',
      senderEmail: '',
      targetSegment: 'Cold Leads',
      budget: 800,
      description: 'SMS nudge to cold leads who have not interacted in 60+ days.',
      audienceCount: 1540,
      sentCount: 1200,
      openedCount: 0,
      clickedCount: 142,
    },
    {
      name: 'Trial Conversion Push',
      type: 'email',
      status: 'completed',
      subject: 'Your trial ends in 48 hours!',
      senderName: 'SMaRT Simulator',
      senderEmail: 'noreply@smartsimulator.com',
      targetSegment: 'Trial Users',
      budget: 0,
      description: 'Final push to convert trial users before their trial expires.',
      audienceCount: 230,
      sentCount: 230,
      openedCount: 198,
      clickedCount: 112,
    },
    {
      name: 'Back-to-School August Promo',
      type: 'social',
      status: 'draft',
      subject: 'Back to School — 40% off!',
      senderName: 'SMaRT Simulator',
      senderEmail: '',
      targetSegment: 'Warm Leads',
      budget: 3000,
      scheduledDate: new Date('2026-08-01'),
      description: 'Social media blitz for the August back-to-school season.',
      audienceCount: 875,
      sentCount: 0,
      openedCount: 0,
      clickedCount: 0,
    },
  ];

  let seededCamp = 0;
  for (const c of campaignData) {
    const exists = await Campaign.findOne({ name: c.name });
    if (!exists) { await Campaign.create(c); seededCamp++; }
  }
  console.log(`✅ ${seededCamp} new campaigns seeded (${campaignData.length - seededCamp} already existed)`);

  console.log('\n🎉 Marketing seed complete!');
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Marketing seed failed:', err);
  process.exit(1);
});
