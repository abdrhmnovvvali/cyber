/**
 * Example Usage of HuggingFace Toxicity Service
 * 
 * This file demonstrates how to use the HuggingFace toxicity analysis service
 * in your controllers and other parts of the application.
 */

const { analyzeToxicity, calculateRiskLevel } = require('./toxicityService');
const { analyzeWithHuggingFace, testConnection } = require('./huggingface.service');

/**
 * Example 1: Basic text analysis
 * This is how it's used in the messageController.js
 */
async function exampleBasicAnalysis() {
  try {
    const text = "This is a sample message that might contain toxic content.";
    
    // Analyze the text
    const analysis = await analyzeToxicity(text);
    
    // Calculate risk level from score
    const riskLevel = calculateRiskLevel(analysis.score);
    
    console.log('Analysis Result:', {
      score: analysis.score,
      riskLevel: riskLevel,
      method: analysis.method,
      details: analysis.details
    });
    
    // Output:
    // {
    //   score: 0.85,
    //   riskLevel: 'HIGH',
    //   method: 'huggingface',
    //   details: {
    //     toxicity: 0.85,
    //     severeToxicity: 0.12,
    //     threat: 0.05,
    //     ...
    //   }
    // }
  } catch (error) {
    console.error('Analysis failed:', error.message);
  }
}

/**
 * Example 2: Direct HuggingFace API usage (without fallback)
 * Use this if you want to handle errors yourself
 */
async function exampleDirectHuggingFace() {
  try {
    const text = "You are an idiot!";
    
    // Direct API call (will throw error if fails)
    const result = await analyzeWithHuggingFace(text);
    
    console.log('Direct HuggingFace Result:', result);
    
    // Output:
    // {
    //   score: 0.92,
    //   details: {
    //     toxicity: 0.92,
    //     insult: 0.88,
    //     ...
    //   },
    //   method: 'huggingface'
    // }
  } catch (error) {
    // Handle specific errors
    if (error.message.includes('rate limit')) {
      console.error('Rate limit exceeded, implement retry logic');
    } else if (error.message.includes('loading')) {
      console.error('Model is loading, wait and retry');
    } else {
      console.error('API error:', error.message);
    }
  }
}

/**
 * Example 3: Testing API connection
 * Useful for health checks or startup validation
 */
async function exampleTestConnection() {
  const isConnected = await testConnection();
  
  if (isConnected) {
    console.log('✅ HuggingFace API is accessible');
  } else {
    console.log('❌ HuggingFace API is not accessible');
    console.log('   Falling back to keyword-based scoring');
  }
}

/**
 * Example 4: Controller usage pattern
 * This matches the pattern used in messageController.js
 */
async function exampleControllerUsage(req, res) {
  try {
    const { content } = req.body;
    
    // Step 1: Analyze toxicity
    const analysis = await analyzeToxicity(content);
    
    // Step 2: Calculate risk level
    const riskLevel = calculateRiskLevel(analysis.score);
    
    // Step 3: Use results (save to database, return response, etc.)
    const result = {
      toxicityScore: analysis.score,
      riskLevel: riskLevel,
      analysisMethod: analysis.method,
      details: analysis.details
    };
    
    // Return or save to database
    return result;
  } catch (error) {
    console.error('Controller error:', error);
    throw error; // Let error handler deal with it
  }
}

/**
 * Example 5: Batch analysis
 * Analyze multiple texts efficiently
 */
async function exampleBatchAnalysis(texts) {
  const results = await Promise.allSettled(
    texts.map(text => analyzeToxicity(text))
  );
  
  return results.map((result, index) => ({
    text: texts[index],
    success: result.status === 'fulfilled',
    analysis: result.status === 'fulfilled' ? result.value : null,
    error: result.status === 'rejected' ? result.reason.message : null
  }));
}

// Export examples for testing
module.exports = {
  exampleBasicAnalysis,
  exampleDirectHuggingFace,
  exampleTestConnection,
  exampleControllerUsage,
  exampleBatchAnalysis
};

// Uncomment to run examples:
// if (require.main === module) {
//   (async () => {
//     console.log('Example 1: Basic Analysis');
//     await exampleBasicAnalysis();
//     
//     console.log('\nExample 2: Direct HuggingFace');
//     await exampleDirectHuggingFace();
//     
//     console.log('\nExample 3: Test Connection');
//     await exampleTestConnection();
//   })();
// }

