import dotenv from 'dotenv';
import path from 'path';
import * as fs from 'fs';
import { s3Storage } from './aws-storage';

// .env dosyasını yükle
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

/**
 * S3 depolama işlevlerini test etmek için ana fonksiyon
 */
async function main() {
  console.log('S3 depolama işlevleri test ediliyor...');
  
  try {
    // Test için geçici dosya oluştur
    const testFilePath = path.join(__dirname, 'test-file.txt');
    const testFileContent = `Bu bir test dosyasıdır. Oluşturulma zamanı: ${new Date().toISOString()}`;
    fs.writeFileSync(testFilePath, testFileContent);
    
    // Benzersiz dosya anahtarı oluştur
    const testKey = s3Storage.generateUniqueKey('test-file.txt', 'tests/');
    console.log(`Test dosya anahtarı: ${testKey}`);
    
    // Dosyayı yükle
    console.log('Dosya yükleniyor...');
    const fileUrl = await s3Storage.uploadLocalFile(testFilePath, testKey);
    console.log(`Dosya başarıyla yüklendi: ${fileUrl}`);
    
    // Dosyanın var olduğunu kontrol et
    console.log('Dosya varlığı kontrol ediliyor...');
    const exists = await s3Storage.fileExists(testKey);
    console.log(`Dosya var mı: ${exists}`);
    
    // İmzalı URL oluştur
    console.log('İmzalı URL oluşturuluyor...');
    const signedUrl = await s3Storage.getSignedUrl(testKey, 60); // 1 dakika geçerli
    console.log(`İmzalı URL: ${signedUrl}`);
    
    // Dosyayı indir
    console.log('Dosya indiriliyor...');
    const downloadedContent = await s3Storage.downloadFile(testKey);
    console.log(`İndirilen dosya içeriği: ${downloadedContent.toString()}`);
    
    // Dosyayı yerel olarak kaydet
    const downloadPath = path.join(__dirname, 'downloaded-test-file.txt');
    console.log(`Dosya yerel olarak kaydediliyor: ${downloadPath}`);
    await s3Storage.downloadToLocal(testKey, downloadPath);
    
    // Dosyayı kopyala
    const copyKey = testKey.replace('test-file', 'test-file-copy');
    console.log(`Dosya kopyalanıyor: ${testKey} -> ${copyKey}`);
    await s3Storage.copyFile(testKey, copyKey);
    
    // Dosya listele
    console.log('Dosyalar listeleniyor...');
    const files = await s3Storage.listFiles('tests/');
    console.log('Dosya listesi:');
    files.forEach(file => console.log(`- ${file}`));
    
    // Test dosyalarını temizle
    console.log('Test dosyaları temizleniyor...');
    await s3Storage.deleteFile(testKey);
    await s3Storage.deleteFile(copyKey);
    
    // Geçici dosyaları temizle
    if (fs.existsSync(testFilePath)) fs.unlinkSync(testFilePath);
    if (fs.existsSync(downloadPath)) fs.unlinkSync(downloadPath);
    
    console.log('✅ Tüm testler başarıyla tamamlandı!');
  } catch (error) {
    console.error('❌ Test sırasında hata oluştu:', error);
  }
}

// Ana fonksiyonu çalıştır
if (require.main === module) {
  main().catch(console.error);
}
