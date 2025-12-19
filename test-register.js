/**
 * Test registration endpoint directly
 */

require('dotenv').config();
const axios = require('axios');

async function testRegister() {
  try {
    console.log('🧪 Testing registration endpoint...\n');
    
    const response = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test User',
      email: 'test@example.com',
      password: 'test123456'
    });
    
    console.log('✅ Success!');
    console.log('Response:', response.data);
  } catch (error) {
    console.error('❌ Error occurred:\n');
    
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Message:', error.response.data.message);
      console.error('Full response:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('No response received. Is the server running?');
      console.error('Start server with: npm run dev');
    } else {
      console.error('Error:', error.message);
    }
  }
}

testRegister();

