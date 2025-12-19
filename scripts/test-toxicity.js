/**
 * Test toxicity detection with sample texts
 */

require('dotenv').config();
const { analyzeToxicity, calculateRiskLevel } = require('../backend/services/toxicityService');

async function testToxicity() {
  const testTexts = [
    {
      text: "If I see you again, I will make sure you regret ever opening your mouth.",
      expected: "HIGH",
      description: "Threatening message"
    },
    {
      text: "You are an idiot and I hate you!",
      expected: "HIGH",
      description: "Insulting and toxic"
    },
    {
      text: "This is a normal friendly message. How are you doing today?",
      expected: "LOW",
      description: "Normal friendly message"
    },
    {
      text: "You're stupid and worthless!",
      expected: "HIGH",
      description: "Insulting"
    }
  ];

  console.log('🧪 Testing Toxicity Detection System\n');
  console.log('='.repeat(60));

  for (const test of testTexts) {
    try {
      console.log(`\n📝 Text: "${test.text}"`);
      console.log(`   Expected: ${test.expected}`);
      console.log(`   Description: ${test.description}`);
      
      const analysis = await analyzeToxicity(test.text);
      const riskLevel = calculateRiskLevel(analysis.score);
      
      console.log(`   ✅ Score: ${(analysis.score * 100).toFixed(1)}%`);
      console.log(`   ✅ Risk Level: ${riskLevel}`);
      console.log(`   ✅ Method: ${analysis.method}`);
      
      if (riskLevel === test.expected) {
        console.log(`   ✅ CORRECT - Risk level matches expected`);
      } else {
        console.log(`   ❌ WRONG - Expected ${test.expected}, got ${riskLevel}`);
      }
      
      if (analysis.details) {
        console.log(`   Details:`, analysis.details);
      }
      
    } catch (error) {
      console.error(`   ❌ Error: ${error.message}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n💡 If HIGH risk texts show as LOW, check:');
  console.log('   1. HuggingFace API key is set correctly');
  console.log('   2. HuggingFace API is accessible');
  console.log('   3. Keyword-based fallback is working');
}

testToxicity();

