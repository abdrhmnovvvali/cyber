const axios = require('axios');
const { HfInference } = require('@huggingface/inference');

/**
 * HuggingFace Inference API Service for Toxicity Detection
 * 
 * This service integrates with HuggingFace's Inference API to analyze text
 * for toxic content using the unitary/toxic-bert model.
 * 
 * Model: unitary/toxic-bert
 * Endpoint: https://api-inference.huggingface.co/models/unitary/toxic-bert
 */

// HuggingFace Inference API endpoints
// Updated for 2024 API changes - try multiple formats
const HUGGINGFACE_ENDPOINTS = [
  'https://router.huggingface.co/hf-inference/models/unitary/toxic-bert'
];
const REQUEST_TIMEOUT = 30000; // 30 seconds timeout (models may need time to load)
const MAX_RETRIES = 3; // Maximum retries for 503 (model loading)

/**
 * Analyze text using HuggingFace Inference API
 * 
 * @param {string} text - The text to analyze for toxicity
 * @returns {Promise<Object>} Analysis result with score and details
 * @throws {Error} If API request fails or API key is missing
 */
const analyzeWithHuggingFace = async (text) => {
  try {
    const apiKey = process.env.HUGGINGFACE_API_KEY;

    if (!apiKey) {
      throw new Error('HuggingFace API key not configured. Please set HUGGINGFACE_API_KEY in your .env file');
    }

    // Validate input
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      throw new Error('Invalid input: text must be a non-empty string');
    }

    // Try using official HuggingFace SDK first
    try {
      const hf = new HfInference(apiKey);
      const response = await Promise.race([
        hf.textClassification({
          model: 'unitary/toxic-bert',
          inputs: text.trim()
        }),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('SDK timeout')), REQUEST_TIMEOUT)
        )
      ]);
      
      // Parse SDK response format
      const result = parseHuggingFaceResponse(response);
      
      return {
        score: result.toxicityScore,
        details: result.details,
        method: 'huggingface-sdk'
      };
    } catch (sdkError) {
      // If SDK fails, fall back to direct API calls
      console.log('HuggingFace SDK failed, trying direct API...', sdkError.message);
      
      // Prepare request
      const requestBody = {
        inputs: text.trim()
      };

      const headers = {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      };

      // Make API request - try multiple endpoints with retry logic
      let response;
      let lastError;
      
      for (const endpoint of HUGGINGFACE_ENDPOINTS) {
        for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
          try {
            response = await axios.post(
              endpoint,
              requestBody,
              {
                headers,
                timeout: REQUEST_TIMEOUT
              }
            );
            
            // Handle 503 - model is loading
            if (response.status === 503) {
              const waitTime = response.data?.estimated_time || 10;
              if (attempt < MAX_RETRIES) {
                console.log(`HuggingFace model loading, waiting ${waitTime}s (attempt ${attempt + 1}/${MAX_RETRIES + 1})...`);
                await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
                continue; // Retry
              } else {
                throw new Error(`HuggingFace model is still loading after ${MAX_RETRIES} retries`);
              }
            }
            
            // Success - break out of loops
            if (response.status === 200) {
              break;
            }
          } catch (error) {
            lastError = error;
            
            // Handle 503 - model loading
            if (error.response && error.response.status === 503) {
              const waitTime = error.response.data?.estimated_time || 10;
              if (attempt < MAX_RETRIES) {
                console.log(`HuggingFace model loading, waiting ${waitTime}s (attempt ${attempt + 1}/${MAX_RETRIES + 1})...`);
                await new Promise(resolve => setTimeout(resolve, waitTime * 1000));
                continue; // Retry
              } else {
                throw new Error(`HuggingFace model is still loading after ${MAX_RETRIES} retries`);
              }
            }
            
            // If it's a 410 (deprecated) or 404 (not found), try next endpoint
            if (error.response && (error.response.status === 410 || error.response.status === 404)) {
              break; // Try next endpoint
            }
            
            // For 401 (unauthorized), don't retry
            if (error.response && error.response.status === 401) {
              throw error;
            }
            
            // For other errors on last attempt, throw
            if (attempt === MAX_RETRIES) {
              throw error;
            }
          }
          
          if (response && response.status === 200) break;
        }
        
        if (response && response.status === 200) break;
      }
      
      if (!response || response.status !== 200) {
        throw lastError || new Error('All HuggingFace API endpoints failed');
      }

      // Parse HuggingFace response
      const result = parseHuggingFaceResponse(response.data);

      return {
        score: result.toxicityScore,
        details: result.details,
        method: 'huggingface-api'
      };
    }
  } catch (error) {
    // Handle specific error cases
    if (error.response) {
      // API returned an error response
      const status = error.response.status;
      const message = error.response.data?.error || error.message;

      if (status === 503) {
        // Model is loading (common on first request)
        throw new Error('HuggingFace model is loading. Please try again in a few seconds.');
      } else if (status === 429) {
        // Rate limit exceeded
        throw new Error('HuggingFace API rate limit exceeded. Please try again later.');
      } else if (status === 401) {
        // Unauthorized (invalid API key)
        throw new Error('Invalid HuggingFace API key. Please check your HUGGINGFACE_API_KEY.');
      } else {
        throw new Error(`HuggingFace API error (${status}): ${message}`);
      }
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('HuggingFace API request timeout. The service may be temporarily unavailable.');
    } else {
      // Error in request setup
      throw new Error(`HuggingFace API error: ${error.message}`);
    }
  }
};

/**
 * Parse HuggingFace API response and extract toxicity scores
 * 
 * The toxic-bert model returns predictions in the format:
 * [
 *   [["toxic", 0.95], ["severe_toxic", 0.02], ["obscene", 0.01], ...],
 *   ...
 * ]
 * 
 * Or sometimes as an object with label and score:
 * [
 *   [{label: "toxic", score: 0.95}, {label: "severe_toxic", score: 0.02}, ...],
 *   ...
 * ]
 * 
 * @param {Array|Object} apiResponse - Raw response from HuggingFace API
 * @returns {Object} Parsed result with toxicity score and details
 */
const parseHuggingFaceResponse = (apiResponse) => {
  try {
    // Handle different response formats
    let predictions = [];

    if (Array.isArray(apiResponse)) {
      // Get first element if nested array
      const firstElement = apiResponse[0];
      
      if (Array.isArray(firstElement)) {
        // Check if it's nested array of arrays: [[[{label, score}, ...]]]
        if (firstElement.length > 0 && Array.isArray(firstElement[0])) {
          // Format: [[[{label: "toxic", score: 0.95}, ...]]]
          predictions = firstElement[0];
        } else {
          // Format: [[["toxic", 0.95], ...]]
          predictions = firstElement;
        }
      } else if (typeof firstElement === 'object' && firstElement !== null) {
        // Format: [{label: "toxic", score: 0.95}, ...] (new API format)
        predictions = Array.isArray(firstElement) ? firstElement : apiResponse;
      } else {
        // Format: [["toxic", 0.95], ...]
        predictions = apiResponse;
      }
    } else if (typeof apiResponse === 'object' && apiResponse !== null) {
      // Single object response or array of objects
      if (Array.isArray(apiResponse)) {
        predictions = apiResponse;
      } else {
        predictions = [apiResponse];
      }
    } else {
      throw new Error('Unexpected response format from HuggingFace API');
    }

    // Extract scores for different toxicity categories
    const details = {};
    let maxScore = 0;

    // Map of label names we're interested in
    const labelMap = {
      'toxic': 'toxicity',
      'severe_toxic': 'severeToxicity',
      'obscene': 'obscene',
      'threat': 'threat',
      'insult': 'insult',
      'identity_hate': 'identityHate'
    };

    // Parse predictions array
    predictions.forEach((prediction) => {
      let label, score;

      // Handle different prediction formats
      if (Array.isArray(prediction)) {
        // Format: ["toxic", 0.95]
        [label, score] = prediction;
      } else if (typeof prediction === 'object' && prediction !== null) {
        // Format: {label: "toxic", score: 0.95} (SDK format)
        label = prediction.label || prediction[0];
        score = prediction.score !== undefined ? prediction.score : prediction[1];
      } else {
        return; // Skip invalid predictions
      }

      if (typeof label === 'string' && typeof score === 'number') {
        const normalizedLabel = label.toLowerCase();
        const mappedLabel = labelMap[normalizedLabel] || normalizedLabel;

        // Store score (ensure it's between 0 and 1)
        const normalizedScore = Math.max(0, Math.min(1, score));
        details[mappedLabel] = normalizedScore;

        // Track maximum score for overall toxicity
        if (normalizedScore > maxScore) {
          maxScore = normalizedScore;
        }
      }
    });

    // If no predictions found, default to 0
    if (maxScore === 0 && Object.keys(details).length === 0) {
      console.warn('No toxicity predictions found in HuggingFace response');
      details.toxicity = 0;
    }

    // Use the maximum score as the overall toxicity score
    // If we have a specific 'toxicity' score, prefer that
    const toxicityScore = details.toxicity !== undefined 
      ? details.toxicity 
      : maxScore;

    return {
      toxicityScore,
      details: {
        toxicity: toxicityScore,
        ...details
      }
    };
  } catch (error) {
    console.error('Error parsing HuggingFace response:', error);
    throw new Error(`Failed to parse HuggingFace API response: ${error.message}`);
  }
};

/**
 * Test the HuggingFace API connection
 * 
 * @returns {Promise<boolean>} True if API is accessible
 */
const testConnection = async () => {
  try {
    const testText = 'This is a test message';
    await analyzeWithHuggingFace(testText);
    return true;
  } catch (error) {
    console.error('HuggingFace connection test failed:', error.message);
    return false;
  }
};

module.exports = {
  analyzeWithHuggingFace,
  parseHuggingFaceResponse,
  testConnection
};

