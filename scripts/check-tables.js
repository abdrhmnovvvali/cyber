/**
 * Check if database tables exist
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkTables() {
  try {
    console.log('🔍 Checking database connection and tables...\n');
    
    // Test connection
    await prisma.$connect();
    console.log('✅ Database connection successful!\n');
    
    // Check if tables exist
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;
    
    console.log('📊 Existing tables:');
    if (tables.length === 0) {
      console.log('   ❌ No tables found!');
      console.log('\n💡 You need to run migrations:');
      console.log('   npm run prisma:migrate\n');
    } else {
      tables.forEach(table => {
        console.log(`   ✅ ${table.table_name}`);
      });
      
      // Check for required tables
      const requiredTables = ['users', 'messages', 'reports', 'analysis_results'];
      const existingTableNames = tables.map(t => t.table_name);
      const missingTables = requiredTables.filter(t => !existingTableNames.includes(t));
      
      if (missingTables.length > 0) {
        console.log('\n⚠️  Missing required tables:');
        missingTables.forEach(table => {
          console.log(`   ❌ ${table}`);
        });
        console.log('\n💡 Run migrations: npm run prisma:migrate\n');
      } else {
        console.log('\n✅ All required tables exist!\n');
      }
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    
    if (error.code === 'P1001') {
      console.error('\n🔴 Cannot reach database server!');
      console.error('\nPossible issues:');
      console.error('1. Supabase project is paused - restore it in dashboard');
      console.error('2. Connection string is incorrect');
      console.error('3. Network/firewall blocking connection\n');
    }
  } finally {
    await prisma.$disconnect();
  }
}

checkTables();

