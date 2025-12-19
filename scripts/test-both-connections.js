/**
 * Test both Direct and Pooler connections
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

async function testConnection(connectionString, name) {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: connectionString
      }
    }
  });

  try {
    console.log(`\n🔍 Testing ${name}...`);
    await prisma.$connect();
    console.log(`✅ ${name} connection successful!`);
    
    const result = await prisma.$queryRaw`SELECT current_database(), current_user`;
    console.log(`   Database: ${result[0].current_database}`);
    console.log(`   User: ${result[0].current_user}`);
    
    await prisma.$disconnect();
    return true;
  } catch (error) {
    console.log(`❌ ${name} failed: ${error.message}`);
    await prisma.$disconnect();
    return false;
  }
}

async function testBoth() {
  const password = '247136eliA.';
  
  console.log('🧪 Testing Supabase Connection Methods\n');
  console.log('='.repeat(50));
  
  // Direct connection
  const directUrl = `postgresql://postgres:${password}@db.diyzcjkqonicijsmsvqo.supabase.co:5432/postgres?sslmode=require`;
  const directWorks = await testConnection(directUrl, 'Direct Connection (IPv6)');
  
  // Session Pooler connection
  const poolerUrl = `postgresql://postgres.diyzcjkqonicijsmsvqo:${password}@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require`;
  const poolerWorks = await testConnection(poolerUrl, 'Session Pooler (IPv4)');
  
  console.log('\n' + '='.repeat(50));
  console.log('\n📊 Results:');
  console.log(`   Direct Connection: ${directWorks ? '✅ Works' : '❌ Failed'}`);
  console.log(`   Session Pooler: ${poolerWorks ? '✅ Works' : '❌ Failed'}`);
  
  if (poolerWorks && !directWorks) {
    console.log('\n💡 Recommendation: Use Session Pooler (IPv4 compatible)');
    console.log('\nUpdate your .env file with:');
    console.log(`DATABASE_URL="${poolerUrl}"`);
  } else if (directWorks) {
    console.log('\n💡 Recommendation: Use Direct Connection');
    console.log('\nUpdate your .env file with:');
    console.log(`DATABASE_URL="${directUrl}"`);
  } else {
    console.log('\n⚠️  Both connections failed. Check:');
    console.log('   1. Supabase project is active (not paused)');
    console.log('   2. Password is correct');
    console.log('   3. Network/firewall settings');
  }
}

testBoth();

