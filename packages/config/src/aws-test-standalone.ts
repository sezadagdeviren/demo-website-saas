import { S3Client, ListBucketsCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import path from 'path';

// .env dosyasını yükle
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

// Ortam değişkenlerini kontrol et
const AWS_REGION = process.env.AWS_REGION;
const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;
const S3_BUCKET = process.env.S3_BUCKET;

// Eksik değişkenleri kontrol et
if (!AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !S3_BUCKET) {
  console.error('❌ Eksik AWS ortam değişkenleri:');
  if (!AWS_REGION) console.error('- AWS_REGION eksik');
  if (!AWS_ACCESS_KEY_ID) console.error('- AWS_ACCESS_KEY_ID eksik');
  if (!AWS_SECRET_ACCESS_KEY) console.error('- AWS_SECRET_ACCESS_KEY eksik');
  if (!S3_BUCKET) console.error('- S3_BUCKET eksik');
  
  console.log('\n.env.local dosyasını kontrol edin ve tüm AWS değişkenlerinin doğru ayarlandığından emin olun.');
  process.exit(1);
}

// S3 istemcisi oluştur
const s3Client = new S3Client({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * AWS S3 bağlantı testi
 */
async function testAwsConnection() {
  try {
    console.log('AWS S3 bağlantısı test ediliyor...');
    console.log(`Bölge: ${AWS_REGION}`);
    console.log(`Bucket: ${S3_BUCKET}`);
    
    // ListBuckets komutunu çalıştır
    const command = new ListBucketsCommand({});
    const response = await s3Client.send(command);
    
    console.log('Bağlantı başarılı!');
    console.log('Mevcut S3 bucket\'ları:');
    
    if (response.Buckets && response.Buckets.length > 0) {
      response.Buckets.forEach(bucket => {
        console.log(`- ${bucket.Name} (${bucket.CreationDate})`);
      });
    } else {
      console.log('Hiç bucket bulunamadı.');
    }
    
    // Demo bucket'ın varlığını kontrol et
    const demoBucketExists = response.Buckets?.some(bucket => bucket.Name === S3_BUCKET);
    
    if (demoBucketExists) {
      console.log(`✅ "${S3_BUCKET}" bucket'ı mevcut.`);
    } else {
      console.log(`⚠️ "${S3_BUCKET}" bucket'ı bulunamadı. Bucket'ı oluşturduğunuzdan emin olun.`);
    }
    
  } catch (error) {
    console.error('❌ AWS S3 bağlantı hatası:', error);
    console.log('\nOlası çözümler:');
    console.log('1. AWS kimlik bilgilerinizi kontrol edin (AWS_ACCESS_KEY_ID ve AWS_SECRET_ACCESS_KEY)');
    console.log('2. Bölge ayarınızı kontrol edin (AWS_REGION)');
    console.log('3. IAM kullanıcınızın S3 erişim izinlerine sahip olduğundan emin olun');
    console.log('4. .env.local dosyasındaki değişkenlerin doğru şekilde ayarlandığından emin olun');
  }
}

// Test fonksiyonunu çalıştır
testAwsConnection();
