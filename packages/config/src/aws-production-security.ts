import { configureBucketCORS, configureBucketPolicy, testBucketSecurity } from './aws-security';

/**
 * S3 production security configuration utility
 */
export const s3ProductionSecurity = {
  /**
   * Applies production-grade security configuration to the S3 bucket
   */
  applyProductionSecurityConfig: async () => {
    console.log('Applying production security configuration to S3 bucket...');

    // In production, we want restricted CORS and strict bucket policy
    const corsSuccess = await configureBucketCORS([
      'https://*.demosaas.com',
      'https://demosaas.com'
    ]);

    // Set publicRead to false for production by default, 
    // files should be accessed via signed URLs or a CDN with origin access identity
    const policySuccess = await configureBucketPolicy(false);

    return {
      corsSuccess,
      policySuccess
    };
  },

  /**
   * Tests the current security configuration
   */
  testSecurityConfiguration: async () => {
    return await testBucketSecurity();
  }
};
