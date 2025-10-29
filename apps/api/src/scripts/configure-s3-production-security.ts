import { s3ProductionSecurity } from '@demo-saas/config';
import { logger } from '../utils/logger';

/**
 * Script to apply production security configurations to S3 bucket
 * 
 * This script should be run as part of the deployment process to production
 * environments. It configures enhanced security settings for the S3 bucket.
 * 
 * Usage:
 * ts-node src/scripts/configure-s3-production-security.ts
 */
async function main() {
  logger.info('Starting S3 production security configuration...');
  
  try {
    await s3ProductionSecurity.applyProductionSecurityConfig();
    logger.info('S3 production security configuration completed successfully.');
    
    // Run tests to verify the configuration
    const testResults = await s3ProductionSecurity.testSecurityConfiguration();
    logger.info('Security configuration tests completed:', testResults);
    
    process.exit(0);
  } catch (error) {
    logger.error('Failed to configure S3 production security:', error);
    process.exit(1);
  }
}

// Run the script
main();
