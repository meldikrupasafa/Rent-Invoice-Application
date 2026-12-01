import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import path from 'path';
import fs from 'fs';
const EnvConfig = require('../config/EnvConfig');

export class StorageService {
  private static s3Client: S3Client | null = null;

  /**
   * Returns true if all required Cloudflare R2 environment variables are configured.
   */
  static isR2Enabled(): boolean {
    const env = EnvConfig.get();
    return Boolean(
      env.R2_ACCOUNT_ID &&
      env.R2_ACCESS_KEY_ID &&
      env.R2_SECRET_ACCESS_KEY &&
      env.R2_BUCKET_NAME &&
      env.R2_PUBLIC_URL
    );
  }

  private static getS3Client(): S3Client {
    if (!this.s3Client) {
      const env = EnvConfig.get();
      this.s3Client = new S3Client({
        region: 'auto',
        endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: env.R2_ACCESS_KEY_ID,
          secretAccessKey: env.R2_SECRET_ACCESS_KEY
        }
      });
    }
    return this.s3Client;
  }

  /**
   * Uploads an image buffer to Cloudflare R2 (if configured) or falls back to local disk.
   */
  static async uploadBuffer(
    buffer: Buffer,
    subfolder: string,
    filename: string,
    contentType: string = 'image/webp'
  ): Promise<string> {
    if (this.isR2Enabled()) {
      const env = EnvConfig.get();
      const key = `${subfolder}/${filename}`;
      const client = this.getS3Client();

      await client.send(
        new PutObjectCommand({
          Bucket: env.R2_BUCKET_NAME,
          Key: key,
          Body: buffer,
          ContentType: contentType,
          CacheControl: 'public, max-age=31536000'
        })
      );

      const baseUrl = env.R2_PUBLIC_URL.replace(/\/+$/, '');
      return `${baseUrl}/${key}`;
    }

    // Local disk fallback for offline development
    const uploadDir = path.resolve('public', 'uploads', subfolder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const targetPath = path.join(uploadDir, filename);
    await fs.promises.writeFile(targetPath, buffer);
    return `/uploads/${subfolder}/${filename}`;
  }

  /**
   * Deletes an uploaded file from Cloudflare R2 or local disk.
   */
  static async deleteFile(fileUrl: string): Promise<void> {
    if (!fileUrl) return;

    try {
      const env = EnvConfig.get();
      const baseUrl = env.R2_PUBLIC_URL ? env.R2_PUBLIC_URL.replace(/\/+$/, '') : '';

      if (this.isR2Enabled() && baseUrl && fileUrl.startsWith(baseUrl)) {
        const key = fileUrl.slice(baseUrl.length + 1);
        const client = this.getS3Client();
        await client.send(
          new DeleteObjectCommand({
            Bucket: env.R2_BUCKET_NAME,
            Key: key
          })
        );
        return;
      }

      if (fileUrl.startsWith('/uploads/')) {
        const localPath = path.resolve('public', fileUrl.replace(/^\/+/, ''));
        if (fs.existsSync(localPath)) {
          await fs.promises.unlink(localPath);
        }
      }
    } catch (error: any) {
      console.error('Storage delete warning:', error?.message || error);
    }
  }
}

module.exports = StorageService;
