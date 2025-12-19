/**
 * Quick script to verify .env configuration
 * Run: node scripts/check-env.js
 */

require('dotenv').config();

console.log('🔍 Checking .env configuration...\n');

const checks = [
  { name: 'PORT', value: process.env.PORT, required: false },
  { name: 'NODE_ENV', value: process.env.NODE_ENV, required: false },
  { name: 'DATABASE_URL', value: process.env.DATABASE_URL, required: true },
  { name: 'JWT_SECRET', value: process.env.JWT_SECRET, required: true },
  { name: 'HUGGINGFACE_API_KEY', value: process.env.HUGGINGFACE_API_KEY, required: true },
];

let allGood = true;

checks.forEach(({ name, value, required }) => {
  const status = value ? '✅' : '❌';
  const displayValue = value 
    ? (name === 'HUGGINGFACE_API_KEY' 
        ? `${value.substring(0, 10)}...` 
        : name === 'JWT_SECRET' || name === 'DATABASE_URL'
        ? '***hidden***'
        : value)
    : 'NOT SET';
  
  console.log(`${status} ${name}: ${displayValue}`);
  
  if (required && !value) {
    allGood = false;
  }
});

console.log('\n' + '='.repeat(50));

if (allGood) {
  console.log('✅ All required environment variables are set!');
} else {
  console.log('❌ Some required environment variables are missing!');
  console.log('\nAdd the missing variables to your .env file.');
}

if (process.env.HUGGINGFACE_API_KEY) {
  console.log('\n🤗 HuggingFace API Key is configured!');
  console.log(`   Key starts with: ${process.env.HUGGINGFACE_API_KEY.substring(0, 3)}...`);
}

