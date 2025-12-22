import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  HeadObjectCommand,
  CopyObjectCommand,
  S3ClientConfig
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client, S3_BUCKET } from './aws';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

/**
 * S3 depolama yardımcı sınıfı
 */
export class S3Storage {
  private client: S3Client;
  private bucket: string;

  constructor(client?: S3Client, bucket?: string) {
    if (!client || !bucket) {
      if (!s3Client || !S3_BUCKET) {
        console.warn('⚠️ AWS S3 credentials not configured. S3Storage will not work properly.');
      }
      this.client = s3Client as S3Client;
      this.bucket = S3_BUCKET as string;
    } else {
      this.client = client;
      this.bucket = bucket;
    }
  }

  /**
   * Dosya yükleme
   * @param fileBuffer Dosya içeriği (Buffer)
   * @param key Dosya anahtarı (S3'teki yolu)
   * @param contentType Dosya içerik türü (MIME tipi)
   * @param metadata Ek metadata (isteğe bağlı)
   * @returns Yüklenen dosyanın URL'si
   */
  async uploadFile(
    fileBuffer: Buffer,
    key: string,
    contentType: string,
    metadata: Record<string, string> = {}
  ): Promise<string> {
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: fileBuffer,
        ContentType: contentType,
        Metadata: {
          ...metadata,
          uploadedAt: new Date().toISOString(),
        },
      });

      await this.client.send(command);

      // Dosya URL'sini döndür
      return `https://${this.bucket}.s3.amazonaws.com/${key}`;
    } catch (error) {
      console.error(`❌ Dosya yüklenirken hata oluştu (${key}):`, error);
      throw error;
    }
  }

  /**
   * Yerel dosyayı yükle
   * @param filePath Yerel dosya yolu
   * @param key S3'teki dosya anahtarı (belirtilmezse dosya adı kullanılır)
   * @param contentType Dosya içerik türü (belirtilmezse otomatik tespit edilir)
   * @param metadata Ek metadata (isteğe bağlı)
   * @returns Yüklenen dosyanın URL'si
   */
  async uploadLocalFile(
    filePath: string,
    key?: string,
    contentType?: string,
    metadata: Record<string, string> = {}
  ): Promise<string> {
    try {
      // Dosya içeriğini oku
      const fileBuffer = fs.readFileSync(filePath);

      // Dosya anahtarı belirtilmemişse dosya adını kullan
      const fileKey = key || path.basename(filePath);

      // İçerik türü belirtilmemişse dosya uzantısına göre tahmin et
      const fileContentType = contentType || this.getMimeType(filePath);

      // Dosyayı yükle
      return this.uploadFile(fileBuffer, fileKey, fileContentType, metadata);
    } catch (error) {
      console.error(`❌ Yerel dosya yüklenirken hata oluştu (${filePath}):`, error);
      throw error;
    }
  }

  /**
   * Dosya indir
   * @param key Dosya anahtarı (S3'teki yolu)
   * @returns Dosya içeriği (Buffer)
   */
  async downloadFile(key: string): Promise<Buffer> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const response = await this.client.send(command);

      // Yanıt gövdesini Buffer'a dönüştür
      const chunks: Uint8Array[] = [];
      for await (const chunk of response.Body as any) {
        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    } catch (error) {
      console.error(`❌ Dosya indirilirken hata oluştu (${key}):`, error);
      throw error;
    }
  }

  /**
   * Dosyayı yerel olarak kaydet
   * @param key Dosya anahtarı (S3'teki yolu)
   * @param localPath Yerel kayıt yolu
   */
  async downloadToLocal(key: string, localPath: string): Promise<void> {
    try {
      // Dosyayı indir
      const fileBuffer = await this.downloadFile(key);

      // Klasör yoksa oluştur
      const dir = path.dirname(localPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Dosyayı yerel olarak kaydet
      fs.writeFileSync(localPath, fileBuffer);

      console.log(`✅ Dosya başarıyla indirildi: ${localPath}`);
    } catch (error) {
      console.error(`❌ Dosya yerel olarak kaydedilirken hata oluştu (${key} -> ${localPath}):`, error);
      throw error;
    }
  }

  /**
   * Dosya sil
   * @param key Dosya anahtarı (S3'teki yolu)
   */
  async deleteFile(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      await this.client.send(command);
      console.log(`✅ Dosya başarıyla silindi: ${key}`);
    } catch (error) {
      console.error(`❌ Dosya silinirken hata oluştu (${key}):`, error);
      throw error;
    }
  }

  /**
   * Dosya kopyala
   * @param sourceKey Kaynak dosya anahtarı
   * @param destinationKey Hedef dosya anahtarı
   */
  async copyFile(sourceKey: string, destinationKey: string): Promise<void> {
    try {
      const command = new CopyObjectCommand({
        Bucket: this.bucket,
        CopySource: `${this.bucket}/${sourceKey}`,
        Key: destinationKey,
      });

      await this.client.send(command);
      console.log(`✅ Dosya başarıyla kopyalandı: ${sourceKey} -> ${destinationKey}`);
    } catch (error) {
      console.error(`❌ Dosya kopyalanırken hata oluştu (${sourceKey} -> ${destinationKey}):`, error);
      throw error;
    }
  }

  /**
   * Dosya var mı kontrol et
   * @param key Dosya anahtarı (S3'teki yolu)
   * @returns Dosya varsa true, yoksa false
   */
  async fileExists(key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      await this.client.send(command);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Dosya listele
   * @param prefix Dosya öneki (klasör yolu)
   * @param maxKeys Maksimum dosya sayısı (varsayılan: 1000)
   * @returns Dosya listesi
   */
  async listFiles(prefix: string = '', maxKeys: number = 1000): Promise<string[]> {
    try {
      const command = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: prefix,
        MaxKeys: maxKeys,
      });

      const response = await this.client.send(command);

      // Dosya anahtarlarını döndür
      return (response.Contents || []).map(item => item.Key || '').filter(Boolean);
    } catch (error) {
      console.error(`❌ Dosyalar listelenirken hata oluştu (${prefix}):`, error);
      throw error;
    }
  }

  /**
   * İmzalı URL oluştur (geçici erişim için)
   * @param key Dosya anahtarı (S3'teki yolu)
   * @param expiresIn URL'nin geçerlilik süresi (saniye cinsinden, varsayılan: 3600)
   * @returns İmzalı URL
   */
  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      return await getSignedUrl(this.client, command, { expiresIn });
    } catch (error) {
      console.error(`❌ İmzalı URL oluşturulurken hata oluştu (${key}):`, error);
      throw error;
    }
  }

  /**
   * Benzersiz dosya anahtarı oluştur
   * @param originalFilename Orijinal dosya adı
   * @param prefix Dosya öneki (klasör yolu)
   * @returns Benzersiz dosya anahtarı
   */
  generateUniqueKey(originalFilename: string, prefix: string = ''): string {
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    const extension = path.extname(originalFilename);
    const filename = path.basename(originalFilename, extension);

    // Dosya adını normalize et (boşlukları ve özel karakterleri kaldır)
    const normalizedFilename = filename
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    // Benzersiz dosya anahtarı oluştur
    return `${prefix}${normalizedFilename}-${timestamp}-${randomString}${extension}`;
  }

  /**
   * Tenant bazlı dosya anahtarı oluştur
   * @param tenantId Tenant ID
   * @param originalFilename Orijinal dosya adı
   * @param type Dosya türü (örn. "images", "documents", "avatars")
   * @returns Tenant bazlı benzersiz dosya anahtarı
   */
  generateTenantKey(tenantId: string, originalFilename: string, type: string = 'uploads'): string {
    return this.generateUniqueKey(originalFilename, `tenants/${tenantId}/${type}/`);
  }

  /**
   * Dosya uzantısına göre MIME türünü tahmin et
   * @param filename Dosya adı
   * @returns MIME türü
   */
  private getMimeType(filename: string): string {
    const extension = path.extname(filename).toLowerCase();

    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.ppt': 'application/vnd.ms-powerpoint',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.txt': 'text/plain',
      '.csv': 'text/csv',
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.xml': 'application/xml',
      '.zip': 'application/zip',
      '.mp3': 'audio/mpeg',
      '.mp4': 'video/mp4',
      '.avi': 'video/x-msvideo',
      '.mov': 'video/quicktime',
      '.wav': 'audio/wav',
    };

    return mimeTypes[extension] || 'application/octet-stream';
  }
}

// S3 depolama yardımcı sınıfı örneğini dışa aktar
export const s3Storage = new S3Storage();
