/**
 * Test HuggingFace API directly
 */

require('dotenv').config();
const axios = require('axios');

const HUGGINGFACE_API_URL = 'https://router.huggingface.co/models/unitary/toxic-bert';
const apiKey = process.env.HUGGINGFACE_API_KEY;

async function testHuggingFace() {
  console.log('🧪 Testing HuggingFace API\n');
  console.log('='.repeat(60));
  
  // Check API key
  if (!apiKey) {
    console.error('❌ HUGGINGFACE_API_KEY is not set in .env file!');
    console.log('\n💡 Add to .env:');
    console.log('   HUGGINGFACE_API_KEY=your-key-here\n');
    return;
  }
  
  console.log('✅ API Key is set');
  console.log(`   Key starts with: ${apiKey.substring(0, 10)}...\n`);
  
  // Test different endpoints
  const endpoints = [
    {
      name: 'Router Endpoint with /hf-inference',
      url: 'https://router.huggingface.co/hf-inference/models/unitary/toxic-bert'
    },
    {
      name: 'Router Endpoint (New)',
      url: 'https://router.huggingface.co/models/unitary/toxic-bert'
    },
    {
      name: 'Inference API (Old)',
      url: 'https://api-inference.huggingface.co/models/unitary/toxic-bert'
    }
  ];
  
  const testText = "You are an idiot!";
  
  for (const endpoint of endpoints) {
    console.log(`\n🔍 Testing: ${endpoint.name}`);
    console.log(`   URL: ${endpoint.url}`);
    
    try {
      const response = await axios.post(
        endpoint.url,
        { inputs: testText },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );
      
      console.log('   ✅ SUCCESS!');
      console.log('   Status:', response.status);
      console.log('   Response:', JSON.stringify(response.data).substring(0, 200) + '...');
      
      // Parse response
      if (Array.isArray(response.data) && response.data[0]) {
        const predictions = response.data[0];
        if (Array.isArray(predictions)) {
          console.log('\n   📊 Predictions:');
          predictions.forEach(([label, score]) => {
            if (typeof label === 'string' && typeof score === 'number') {
              console.log(`      ${label}: ${(score * 100).toFixed(1)}%`);
            }
          });
        }
      }
      
      return; // If one works, stop testing
      
    } catch (error) {
      if (error.response) {
        console.log(`   ❌ FAILED: ${error.response.status} ${error.response.statusText}`);
        console.log(`   Error: ${error.response.data?.error || error.message}`);
      } else if (error.request) {
        console.log(`   ❌ TIMEOUT: No response received`);
      } else {
        console.log(`   ❌ ERROR: ${error.message}`);
      }
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('\n💡 Recommendations:');
  console.log('   1. Check your API key at: https://huggingface.co/settings/tokens');
  console.log('   2. Make sure token has "Read" permissions');
  console.log('   3. Check HuggingFace status: https://status.huggingface.co/');
  console.log('   4. The keyword-based fallback is working, so system still functions');
}

testHuggingFace();

