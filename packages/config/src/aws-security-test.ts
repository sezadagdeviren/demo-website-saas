import dotenv from 'dotenv';
import path from 'path';
import { setupBucketSecurity, testBucketSecurity } from './aws-security';

// .env dosyasını yükle
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * S3 bucket güvenlik ayarlarını test etmek için ana fonksiyon
 */
async function main() {
  console.log('S3 bucket güvenlik ayarları test ediliyor...');
  
  // Mevcut güvenlik yapılandırmasını kontrol et
  console.log('\n1. Mevcut güvenlik yapılandırması:');
  await testBucketSecurity();
  
  // Kullanıcıdan onay al
  console.log('\n2. Güvenlik ayarlarını yapılandırmak istiyor musunuz? (y/n)');
  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  readline.question('> ', async (answer: string) => {
    if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
      console.log('\n3. Güvenlik ayarları yapılandırılıyor...');
      
      // Herkese açık okuma erişimi olup olmayacağını sor
      readline.question('Herkese açık okuma erişimi olsun mu? (y/n) > ', async (publicReadAnswer: string) => {
        const publicRead = publicReadAnswer.toLowerCase() === 'y' || publicReadAnswer.toLowerCase() === 'yes';
        
        // Güvenlik ayarlarını yapılandır
        await setupBucketSecurity(publicRead);
        
        console.log('\n4. İşlem tamamlandı.');
        readline.close();
      });
    } else {
      console.log('\nGüvenlik ayarları değiştirilmedi.');
      readline.close();
    }
  });
}

// Ana fonksiyonu çalıştır
if (require.main === module) {
  main().catch(console.error);
}
