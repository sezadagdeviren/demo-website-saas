import dotenv from 'dotenv';
import path from 'path';
import { testWebhooks } from './webhookTester';

// .env dosyasını yükle
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

// Webhook testlerini çalıştır
testWebhooks()
  .then(() => {
    console.log('Webhook tests completed successfully.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error running webhook tests:', error);
    process.exit(1);
  });
