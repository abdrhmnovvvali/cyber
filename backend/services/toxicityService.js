const axios = require('axios');
const { analyzeWithHuggingFace } = require('./huggingface.service');

/**
 * NOTE: This service prioritizes HuggingFace API for toxicity detection.
 * Keyword-based scoring is only used as a last resort fallback.
 */

// Toxic keywords for fallback scoring
const TOXIC_KEYWORDS = {
  high: [
    // Threats and violence
    'kill', 'die', 'suicide', 'murder', 'hurt', 'harm', 'regret', 'revenge',
    'threat', 'threaten', 'destroy', 'ruin', 'end you', 'make sure you',
    // Severe insults
    'hate', 'stupid', 'idiot', 'moron', 'retard', 'ugly', 'fat', 
    'worthless', 'pathetic', 'loser', 'trash', 'garbage', 'scum',
    // Violence indicators
    'beat', 'punch', 'hit', 'attack', 'fight', 'war'
  ],
  medium: [
    'dumb', 'fool', 'crazy', 'insane', 'weird', 'gross', 'disgusting',
    'annoying', 'boring', 'lame', 'weak', 'coward', 'shut up',
    'shut your mouth', 'shut your', 'shut up'
  ],
  low: [
    'bad', 'wrong', 'silly', 'funny', 'strange', 'different'
  ]
};

/**
 * Calculate risk level based on toxicity score
 */
const calculateRiskLevel = (score) => {
  if (score >= 0.7) return 'HIGH';
  if (score >= 0.4) return 'MEDIUM';
  return 'LOW';
};

/**
 * Keyword-based toxicity scoring (fallback)
 */
const keywordBasedScoring = (text) => {
  const lowerText = text.toLowerCase();
  let score = 0;
  let maxScore = 0;

  // Check for high-risk keywords
  TOXIC_KEYWORDS.high.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = lowerText.match(regex);
    if (matches) {
      score += matches.length * 0.3;
      maxScore += matches.length * 0.3;
    }
  });

  // Check for medium-risk keywords
  TOXIC_KEYWORDS.medium.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = lowerText.match(regex);
    if (matches) {
      score += matches.length * 0.15;
      maxScore += matches.length * 0.15;
    }
  });

  // Check for low-risk keywords
  TOXIC_KEYWORDS.low.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = lowerText.match(regex);
    if (matches) {
      score += matches.length * 0.05;
      maxScore += matches.length * 0.05;
    }
  });

  // Check for threatening phrases (higher weight)
  const threateningPhrases = [
    'make sure you', 'will make sure', 'regret', 'you will regret',
    'i will', 'i\'ll', 'going to', 'gonna', 'watch out', 'be careful',
    'you better', 'better not', 'or else',
    'consequences', 'will have consequences', 'every step you take',
    'crossed a line', 'crossed the line', 'from now on',
    'you will pay', 'you\'ll pay', 'pay for this', 'pay the price',
    'you\'re going to', 'you are going to', 'you will see',
    'mark my words', 'remember this', 'you\'ll remember'
  ];
  
  // Check for psychological abuse and demoralization phrases
  const psychologicalAbusePhrases = [
    'no one likes you', 'no one cares', 'nobody likes you', 'nobody cares',
    'you will never', 'you\'ll never', 'you can\'t', 'you cannot',
    'you are nothing', 'you\'re nothing', 'worthless', 'useless',
    'you don\'t matter', 'you never will', 'you always fail',
    'everyone hates you', 'everyone thinks', 'nobody wants you'
  ];
  
  threateningPhrases.forEach(phrase => {
    const regex = new RegExp(phrase, 'gi');
    if (regex.test(lowerText)) {
      score += 0.5; // High weight for threats
      maxScore += 0.5;
    }
  });
  
  // Check for psychological abuse phrases
  psychologicalAbusePhrases.forEach(phrase => {
    const regex = new RegExp(phrase, 'gi');
    if (regex.test(lowerText)) {
      score += 0.4; // High weight for psychological abuse
      maxScore += 0.4;
    }
  });
  
  // Normalize score to 0-1 range
  const normalizedScore = Math.min(score / Math.max(maxScore, 1), 1);
  
  // Add intensity multiplier based on text length and caps
  const capsRatio = (text.match(/[A-Z]/g) || []).length / Math.max(text.length, 1);
  const intensityMultiplier = 1 + (capsRatio * 0.3); // Increased from 0.2
  
  // Minimum score boost for threatening language
  const finalScore = Math.min(normalizedScore * intensityMultiplier, 1);
  
  // If text contains threats but score is still low, boost it
  if (threateningPhrases.some(phrase => new RegExp(phrase, 'gi').test(lowerText)) && finalScore < 0.7) {
    return Math.max(finalScore, 0.75); // Ensure threats are at least HIGH
  }
  
  // If text contains psychological abuse, boost to HIGH
  if (psychologicalAbusePhrases.some(phrase => new RegExp(phrase, 'gi').test(lowerText)) && finalScore < 0.7) {
    return Math.max(finalScore, 0.73); // Ensure psychological abuse is at least HIGH
  }
  
  // Boost score for severe insults (idiot, hate, stupid, worthless together)
  const severeInsults = ['idiot', 'hate', 'stupid', 'worthless', 'pathetic', 'useless'];
  const severeCount = severeInsults.filter(word => lowerText.includes(word)).length;
  if (severeCount >= 2 && finalScore < 0.7) {
    return Math.max(finalScore, 0.72); // Boost to HIGH for multiple severe insults
  }
  
  // Check for demoralization patterns (multiple negative statements)
  const demoralizationPatterns = [
    /no one.*you/gi,
    /nobody.*you/gi,
    /you will never/gi,
    /you'll never/gi,
    /you can't.*you/gi,
    /you cannot.*you/gi
  ];
  
  const demoralizationCount = demoralizationPatterns.filter(pattern => pattern.test(text)).length;
  if (demoralizationCount >= 2 && finalScore < 0.7) {
    return Math.max(finalScore, 0.74); // Boost for multiple demoralization statements
  }
  
  return finalScore;
};

/**
 * Analyze text using HuggingFace Inference API
 * This function wraps the HuggingFace service for consistency
 */
const analyzeWithHuggingFaceAPI = async (text) => {
  try {
    const result = await analyzeWithHuggingFace(text);
    return result;
  } catch (error) {
    console.error('HuggingFace API error:', error.message);
    throw error;
  }
};

/**
 * Post-process HuggingFace results to catch subtle threats
 * Some threatening messages may have low toxicity scores but contain threats
 */
const postProcessHuggingFaceResult = (result, originalText) => {
  const lowerText = originalText.toLowerCase();
  
  // Threatening patterns that should boost score
  const threatPatterns = [
    /consequences/i,
    /every step you take/i,
    /crossed a line/i,
    /crossed the line/i,
    /from now on/i,
    /will have consequences/i,
    /you will pay/i,
    /you'll pay/i,
    /pay for this/i,
    /mark my words/i,
    /remember this/i
  ];
  
  // Check if text contains threatening patterns
  const hasThreatPattern = threatPatterns.some(pattern => pattern.test(originalText));
  
  // If HuggingFace score is low but text contains threats, boost it
  if (hasThreatPattern && result.score < 0.7) {
    // Boost score based on threat severity
    // For explicit threats, ensure they reach HIGH level (>= 0.7)
    const threatBoost = Math.max(0.7 - result.score, 0.5); // At least 50% boost, or enough to reach 0.7
    const boostedScore = Math.min(result.score + threatBoost, 1.0);
    
    return {
      ...result,
      score: boostedScore,
      details: {
        ...result.details,
        threatBoost: threatBoost,
        originalScore: result.score,
        threatDetected: true
      },
      method: result.method + '-enhanced'
    };
  }
  
  return result;
};

/**
 * Main toxicity analysis function - HuggingFace API primary
 * 
 * Priority:
 * 1. HuggingFace Inference API (unitary/toxic-bert model) - PRIMARY METHOD
 * 2. Post-process results to catch subtle threats
 * 3. Fallback to keyword-based scoring ONLY if API completely fails
 * 
 * @param {string} text - Text to analyze for toxicity
 * @returns {Promise<Object>} Analysis result with score, details, and method
 */
const analyzeToxicity = async (text) => {
  try {
    // Primary method: HuggingFace API
    const result = await analyzeWithHuggingFaceAPI(text);
    
    // If HuggingFace returns valid result, post-process it
    if (result && result.score !== undefined && result.score !== null) {
      // Post-process to catch subtle threats
      const enhancedResult = postProcessHuggingFaceResult(result, text);
      return enhancedResult;
    }
    
    // If result is invalid, fall back
    throw new Error('Invalid HuggingFace API response');
  } catch (error) {
    // Only use keyword fallback if HuggingFace completely fails
    // Log the error for debugging
    console.warn('HuggingFace API failed, using keyword-based fallback:', error.message);
    
    // Fallback to keyword-based scoring (minimal, only for critical failures)
    const score = keywordBasedScoring(text);
    
    return {
      score,
      details: {
        toxicity: score,
        method: 'keyword-based-fallback',
        warning: 'HuggingFace API unavailable, using fallback method'
      },
      method: 'keyword-fallback'
    };
  }
};

module.exports = {
  analyzeToxicity,
  calculateRiskLevel,
  keywordBasedScoring
};

