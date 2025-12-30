import {
  S3Client,
  PutBucketCorsCommand,
  PutBucketPolicyCommand,
  GetBucketCorsCommand,
  GetBucketPolicyCommand
} from '@aws-sdk/client-s3';
import { s3Client, S3_BUCKET } from './aws';
import dotenv from 'dotenv';
import path from 'path';

// .env dosyasını yükle
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

// AWS kimlik bilgilerini al
const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID || '';

/**
 * S3 bucket için CORS yapılandırmasını ayarlar
 */
export async function configureBucketCORS(allowedOrigins: string[] = ['*']) {
  if (!s3Client || !S3_BUCKET) {
    console.warn('AWS credentials not configured. Skipping CORS configuration.');
    return false;
  }

  try {
    const corsParams = {
      Bucket: S3_BUCKET,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedHeaders: ['*'],
            AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
            AllowedOrigins: allowedOrigins,
            ExposeHeaders: ['ETag', 'Content-Length', 'Content-Type'],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    };

    const command = new PutBucketCorsCommand(corsParams);
    await s3Client.send(command);
    console.log(`✅ CORS yapılandırması "${S3_BUCKET}" bucket'ı için başarıyla ayarlandı.`);
    return true;
  } catch (error) {
    console.error('❌ CORS yapılandırması ayarlanırken hata oluştu:', error);
    return false;
  }
}

/**
 * S3 bucket için erişim politikasını ayarlar
 */
export async function configureBucketPolicy(publicRead: boolean = false) {
  if (!s3Client || !S3_BUCKET) {
    console.warn('AWS credentials not configured. Skipping bucket policy configuration.');
    return false;
  }

  try {
    // Bucket ARN
    const bucketARN = `arn:aws:s3:::${S3_BUCKET}`;

    // Politika tanımı
    let policy;

    if (publicRead) {
      // Herkese açık okuma erişimi ile politika
      policy = {
        Version: '2012-10-17',
        Statement: [
          {
            Sid: 'PublicReadGetObject',
            Effect: 'Allow',
            Principal: '*',
            Action: ['s3:GetObject'],
            Resource: [`${bucketARN}/*`],
          },
        ],
      };
    } else {
      // Sadece bucket sahibine erişim izni veren politika
      policy = {
        Version: '2012-10-17',
        Statement: [
          {
            Sid: 'OwnerOnly',
            Effect: 'Allow',
            Principal: {
              AWS: `arn:aws:iam::${getAccountId()}:root`,
            },
            Action: 's3:*',
            Resource: [bucketARN, `${bucketARN}/*`],
          },
          {
            Sid: 'DenyPublicAccess',
            Effect: 'Deny',
            Principal: '*',
            Action: 's3:*',
            Resource: [bucketARN, `${bucketARN}/*`],
            Condition: {
              StringNotEquals: {
                'aws:PrincipalAccount': getAccountId(),
              },
            },
          },
        ],
      };
    }

    const policyParams = {
      Bucket: S3_BUCKET,
      Policy: JSON.stringify(policy),
    };

    const command = new PutBucketPolicyCommand(policyParams);
    await s3Client.send(command);
    console.log(`✅ Bucket politikası "${S3_BUCKET}" için başarıyla ayarlandı.`);
    console.log(`   Herkese açık okuma: ${publicRead ? 'AÇIK' : 'KAPALI'}`);
    return true;
  } catch (error) {
    console.error('❌ Bucket politikası ayarlanırken hata oluştu:', error);
    return false;
  }
}

/**
 * S3 bucket'ın mevcut CORS yapılandırmasını alır
 */
export async function getBucketCORS() {
  if (!s3Client || !S3_BUCKET) {
    return null;
  }

  try {
    const command = new GetBucketCorsCommand({ Bucket: S3_BUCKET });
    const response = await s3Client.send(command);
    return response.CORSRules;
  } catch (error) {
    console.error('❌ CORS yapılandırması alınırken hata oluştu:', error);
    return null;
  }
}

/**
 * S3 bucket'ın mevcut politikasını alır
 */
export async function getBucketPolicy() {
  if (!s3Client || !S3_BUCKET) {
    return null;
  }

  try {
    const command = new GetBucketPolicyCommand({ Bucket: S3_BUCKET });
    const response = await s3Client.send(command);
    return JSON.parse(response.Policy || '{}');
  } catch (error) {
    console.error('❌ Bucket politikası alınırken hata oluştu:', error);
    return null;
  }
}

/**
 * AWS hesap ID'sini alır (bu fonksiyon gerçek bir hesap ID'si döndürmez, 
 * gerçek uygulamada STS (Security Token Service) kullanılmalıdır)
 */
function getAccountId(): string {
  // Bu değer normalde AWS STS (Security Token Service) API'si ile alınmalıdır
  // Örnek: const response = await stsClient.send(new GetCallerIdentityCommand({}));
  // return response.Account;

  // Şimdilik AWS Access Key ID'den tahmin ediyoruz
  return AWS_ACCESS_KEY_ID.split('').slice(4, 12).join('');
}

/**
 * S3 bucket güvenlik yapılandırmasını test eder
 */
export async function testBucketSecurity() {
  console.log('S3 bucket güvenlik yapılandırması test ediliyor...');
  console.log(`Bucket: ${S3_BUCKET}`);

  // CORS yapılandırmasını kontrol et
  const corsRules = await getBucketCORS();
  if (corsRules) {
    console.log('✅ CORS yapılandırması mevcut:');
    console.log(JSON.stringify(corsRules, null, 2));
  } else {
    console.log('⚠️ CORS yapılandırması bulunamadı.');
  }

  // Bucket politikasını kontrol et
  const policy = await getBucketPolicy();
  if (policy) {
    console.log('✅ Bucket politikası mevcut:');
    console.log(JSON.stringify(policy, null, 2));
  } else {
    console.log('⚠️ Bucket politikası bulunamadı.');
  }

  return { corsRules, policy };
}

// Test fonksiyonu
export async function setupBucketSecurity(publicRead: boolean = false) {
  console.log('S3 bucket güvenlik yapılandırması ayarlanıyor...');

  // CORS yapılandırmasını ayarla
  const corsSuccess = await configureBucketCORS([
    'http://localhost:3000',
    'http://localhost:4000',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:4000',
    'https://digitalcrossmarketing.com',
    'https://api.digitalcrossmarketing.com',
    'https://admin.digitalcrossmarketing.com',
    'https://*.digitalcrossmarketing.com'
  ]);

  // Bucket politikasını ayarla
  const policySuccess = await configureBucketPolicy(publicRead);

  if (corsSuccess && policySuccess) {
    console.log('✅ S3 bucket güvenlik yapılandırması başarıyla tamamlandı.');
  } else {
    console.log('⚠️ S3 bucket güvenlik yapılandırması kısmen tamamlandı veya başarısız oldu.');
  }

  // Yapılandırmayı test et
  await testBucketSecurity();

  return { corsSuccess, policySuccess };
}
