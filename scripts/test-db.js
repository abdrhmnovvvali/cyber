/**
 * Test database connection
 * Run: node scripts/test-db.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testConnection() {
  try {
    console.log('🔍 Testing database connection...\n');
    console.log('Database URL:', process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@'));
    console.log('\nAttempting to connect...\n');

    // Try to connect
    await prisma.$connect();
    console.log('✅ Database connection successful!\n');

    // Try a simple query
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    console.log('✅ Database query successful!');
    console.log('Result:', result);

    // Check if tables exist
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    
    console.log('\n📊 Existing tables:');
    if (tables.length === 0) {
      console.log('   No tables found. You need to run migrations.');
    } else {
      tables.forEach(table => {
        console.log(`   - ${table.table_name}`);
      });
    }

  } catch (error) {
    console.error('\n❌ Database connection failed!\n');
    console.error('Error:', error.message);
    console.error('\nPossible issues:');
    console.error('1. Database server is not running');
    console.error('2. Incorrect DATABASE_URL in .env');
    console.error('3. Network/firewall blocking connection');
    console.error('4. Database credentials are wrong');
    console.error('5. Supabase project might be paused (free tier)');
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();

