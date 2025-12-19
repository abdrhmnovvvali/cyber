/**
 * Create tables using direct SQL connection
 * This bypasses Prisma migration issues with pooler
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

async function createTables() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔍 Reading SQL script...\n');
    
    // Read SQL file
    const sqlPath = path.join(__dirname, '..', 'prisma', 'init.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    console.log(`📝 Found ${statements.length} SQL statements\n`);
    console.log('🔄 Executing SQL statements...\n');
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        try {
          await prisma.$executeRawUnsafe(statement);
          console.log(`✅ Statement ${i + 1}/${statements.length} executed`);
        } catch (error) {
          // Ignore "already exists" errors
          if (error.message.includes('already exists') || 
              error.message.includes('duplicate key')) {
            console.log(`⚠️  Statement ${i + 1} skipped (already exists)`);
          } else {
            console.error(`❌ Error in statement ${i + 1}:`, error.message);
            throw error;
          }
        }
      }
    }
    
    console.log('\n✅ All tables created successfully!\n');
    
    // Verify tables
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `;
    
    console.log('📊 Created tables:');
    tables.forEach(table => {
      console.log(`   ✅ ${table.table_name}`);
    });
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\n💡 Try using Supabase SQL Editor instead:');
    console.error('   1. Go to Supabase Dashboard → SQL Editor');
    console.error('   2. Copy content from prisma/init.sql');
    console.error('   3. Paste and run in SQL Editor\n');
  } finally {
    await prisma.$disconnect();
  }
}

createTables();

