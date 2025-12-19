/**
 * Verify database credentials
 * This helps diagnose authentication issues
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: ['error'],
});

async function verifyCredentials() {
  console.log('🔍 Verifying database credentials...\n');
  
  // Parse connection string (safely)
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('❌ DATABASE_URL not found in .env file');
    return;
  }

  try {
    // Extract info from connection string
    const url = new URL(dbUrl.replace('postgresql://', 'http://'));
    console.log('📊 Connection Details:');
    console.log('   Host:', url.hostname);
    console.log('   Port:', url.port || '5432');
    console.log('   Database:', url.pathname.substring(1) || 'postgres');
    console.log('   Username:', url.username || 'not specified');
    console.log('   Password:', url.password ? '***' + url.password.slice(-3) : 'not specified');
    console.log('');
    
    console.log('🔄 Attempting to connect...\n');
    
    // Try to connect
    await prisma.$connect();
    console.log('✅ Connection successful!');
    
    // Try a simple query
    const result = await prisma.$queryRaw`SELECT current_database(), current_user`;
    console.log('✅ Authentication successful!');
    console.log('   Database:', result[0].current_database);
    console.log('   User:', result[0].current_user);
    
  } catch (error) {
    console.error('\n❌ Connection failed!\n');
    
    if (error.message.includes('Tenant or user not found')) {
      console.error('🔴 Error: Tenant or user not found');
      console.error('\nThis means:');
      console.error('   - The username in your connection string is incorrect');
      console.error('   - OR the user doesn\'t exist in the database');
      console.error('   - OR the password is wrong\n');
      
      console.log('💡 Solutions:\n');
      console.log('1. For Supabase:');
      console.log('   - Go to Supabase Dashboard → Project Settings → Database');
      console.log('   - Check the "Connection string" section');
      console.log('   - Make sure you\'re using the correct username (usually "postgres")');
      console.log('   - Verify the password is correct\n');
      
      console.log('2. Reset Database Password (Supabase):');
      console.log('   - Supabase Dashboard → Project Settings → Database');
      console.log('   - Click "Reset database password"');
      console.log('   - Copy the new password');
      console.log('   - Update DATABASE_URL in .env file\n');
      
      console.log('3. Check Connection String Format:');
      console.log('   Should be: postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE');
      console.log('   Example: postgresql://postgres:mypass@host:5432/postgres\n');
      
    } else if (error.message.includes('password authentication failed')) {
      console.error('🔴 Error: Password authentication failed');
      console.error('\nThe password in your connection string is incorrect.\n');
      console.log('💡 Solution:');
      console.log('   - Reset password in Supabase Dashboard');
      console.log('   - Update DATABASE_URL in .env file\n');
      
    } else if (error.message.includes("Can't reach")) {
      console.error('🔴 Error: Cannot reach database server');
      console.error('\nThe database server is not accessible.\n');
      console.log('💡 Solutions:');
      console.log('   - Check if Supabase project is active (not paused)');
      console.log('   - Verify the hostname is correct');
      console.log('   - Check network/firewall settings\n');
      
    } else {
      console.error('Error:', error.message);
    }
    
    console.log('Current DATABASE_URL format:');
    const url = new URL(dbUrl.replace('postgresql://', 'http://'));
    console.log(`   postgresql://${url.username}:***@${url.hostname}:${url.port || '5432'}${url.pathname}`);
  } finally {
    await prisma.$disconnect();
  }
}

verifyCredentials();

