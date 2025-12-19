/**
 * Script to help diagnose and fix database connection issues
 */

require('dotenv').config();

console.log('🔍 Database Connection Diagnostic Tool\n');
console.log('='.repeat(50));

// Check if DATABASE_URL is set
if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set in .env file!');
  console.log('\nPlease add DATABASE_URL to your .env file:');
  console.log('DATABASE_URL="postgresql://user:password@host:port/database?schema=public"');
  process.exit(1);
}

console.log('✅ DATABASE_URL is set');
console.log('   URL:', process.env.DATABASE_URL.replace(/:[^:@]+@/, ':****@'));

// Parse connection string
try {
  const url = new URL(process.env.DATABASE_URL.replace('postgresql://', 'http://'));
  console.log('\n📊 Connection Details:');
  console.log('   Host:', url.hostname);
  console.log('   Port:', url.port || '5432');
  console.log('   Database:', url.pathname.substring(1) || 'postgres');
  console.log('   Username:', url.username || 'not specified');
} catch (e) {
  console.log('\n⚠️  Could not parse DATABASE_URL');
}

console.log('\n' + '='.repeat(50));
console.log('\n💡 Common Solutions:\n');

console.log('1. For Supabase:');
console.log('   - Check if project is paused (restore it in dashboard)');
console.log('   - Verify connection string in Supabase Settings → Database');
console.log('   - Make sure you\'re using the correct password\n');

console.log('2. For Local PostgreSQL:');
console.log('   - Ensure PostgreSQL is running: pg_isready');
console.log('   - Create database: createdb safenet');
console.log('   - Check credentials in .env file\n');

console.log('3. For Network Issues:');
console.log('   - Check firewall settings');
console.log('   - Verify host/port are correct');
console.log('   - Try ping the database host\n');

console.log('4. Run migrations after fixing connection:');
console.log('   npm run prisma:migrate\n');

