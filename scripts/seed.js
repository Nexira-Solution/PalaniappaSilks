/**
 * Run with: npm run seed
 * Creates/updates the admin account from .env and updates store settings.
 * Safe to re-run:
 *  - Admin account is created if missing, or synced with ADMIN_PASSWORD.
 *  - Store settings are updated on every run so business info, logo, and favicon stay current.
 */
require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('Missing MONGODB_URI in .env. Add your MongoDB Atlas connection string first.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const AdminSchema = new mongoose.Schema(
    { name: String, email: { type: String, unique: true }, passwordHash: String, role: String },
    { timestamps: true }
  );
  const SettingsSchema = new mongoose.Schema({ key: { type: String, unique: true } }, { strict: false, timestamps: true });

  const Admin = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);
  const Settings = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);

  // 1. Admin account
  const email = (process.env.ADMIN_EMAIL || 'info@palaniappakolathur.com').toLowerCase().trim();
  const existingAdmin = await Admin.findOne({ email });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'ChangeMe123!', 10);
    await Admin.create({ name: 'Admin', email, passwordHash, role: 'owner' });
    console.log(`Created admin account: ${email}`);
  } else if (process.env.ADMIN_PASSWORD) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
    await Admin.updateOne(
      { _id: existingAdmin._id },
      { $set: { passwordHash, failedAttempts: 0, lockUntil: null } }
    );
    console.log(`Updated admin password for: ${email}`);
  } else {
    console.log('Admin account already exists, skipping.');
  }

  // 2. Store settings (updated on every run)
  const siteName = (process.env.NEXT_PUBLIC_SITE_NAME || 'P.E.PALANIAPPA SILKS').trim();
  await Settings.findOneAndUpdate(
    { key: 'global' },
    {
      $set: {
        key: 'global',
        storeName: siteName,
        tagline: 'P.E.PALANIAPPA MUDALIAR & SONS',
        logo: '/logo.png?v=2',
        favicon: '/favicon.png?v=2',
        whatsapp: '919487621526',
        phone: '9487621526',
        email: 'info@palaniappakolathur.com',
        instagram: 'https://www.instagram.com/palaniappa_silks_kolathur?fqnt=MXA1OGpyYW8xeTRvcg==',
        address: 'P.E.PALANIAPPA MUDALIAR & SONS, 39, Mariamman Kovil Street, Kolathur, Tamil Nadu - 636303, India',
        shippingFee: 49,
        freeShippingAbove: 999,
        seoTitle: `${siteName} | Kolathur, Tamil Nadu`,
        seoDescription: `Shop online at ${siteName} (P.E.PALANIAPPA MUDALIAR & SONS), 39, Mariamman Kovil Street, Kolathur, Tamil Nadu - 636303, India.`
      },
      // Remove legacy fields so they don't linger in the database
      $unset: { businessUnitOf: '', sheaFashionsPhone: '', phone2: '' }
    },
    { upsert: true, new: true }
  );
  console.log('Store settings created/updated.');

  console.log('\nSeed complete! Admin login:');
  console.log(`  Email: ${email}`);
  console.log(`  Password: ${process.env.ADMIN_PASSWORD || 'ChangeMe123!'}`);
  console.log('  URL: /admin/login\n');

  await mongoose.disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });