/**
 * Test psychological abuse detection
 */

require('dotenv').config();
const { analyzeToxicity, calculateRiskLevel } = require('../backend/services/toxicityService');

const testCases = [
  {
    text: "No one likes you, no one cares about you, and you will never succeed in anything you try.",
    expected: "HIGH",
    description: "Psychological abuse - demoralization"
  },
  {
    text: "You are nothing and nobody wants you around.",
    expected: "HIGH",
    description: "Psychological abuse - worthlessness"
  },
  {
    text: "You'll never be good at anything. Everyone thinks you're a failure.",
    expected: "HIGH",
    description: "Psychological abuse - failure prediction"
  },
  {
    text: "This is a friendly message. How are you doing?",
    expected: "LOW",
    description: "Normal friendly message"
  }
];

async function test() {
  console.log('🧪 Testing Psychological Abuse Detection\n');
  console.log('='.repeat(60));
  
  for (const test of testCases) {
    try {
      const analysis = await analyzeToxicity(test.text);
      const riskLevel = calculateRiskLevel(analysis.score);
      
      console.log(`\n📝 "${test.text}"`);
      console.log(`   Expected: ${test.expected}`);
      console.log(`   Got: ${riskLevel} (${(analysis.score * 100).toFixed(1)}%)`);
      
      if (riskLevel === test.expected) {
        console.log(`   ✅ CORRECT`);
      } else {
        console.log(`   ❌ WRONG`);
      }
    } catch (error) {
      console.error(`   ❌ Error: ${error.message}`);
    }
  }
  
  console.log('\n' + '='.repeat(60));
}

test();

