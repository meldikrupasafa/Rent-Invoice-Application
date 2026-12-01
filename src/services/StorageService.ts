import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { v2 as cloudinary } from 'cloudinary';
import path from 'path';
import fs from 'fs';
const EnvConfig = require('../config/EnvConfig');

export type StorageProviderType = 'r2' | 'cloudinary' | 'local';

export class StorageService {
  private static s3Client: S3Client | null = null;
  private static cloudinaryConfigured = false;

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

  /**
   * Returns true if all required Cloudinary environment variables are configured.
   */
  static isCloudinaryEnabled(): boolean {
    const env = EnvConfig.get();
    return Boolean(
      env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
    );
  }

  /**
   * Resolves the active storage provider based on STORAGE_PROVIDER and configured env keys.
   */
  static getActiveProvider(): StorageProviderType {
    const env = EnvConfig.get();
    const configured = (env.STORAGE_PROVIDER || 'auto').toLowerCase();

    if (configured === 'r2') {
      if (this.isR2Enabled()) return 'r2';
      throw new Error('STORAGE_PROVIDER=r2 is set, but R2_* environment variables are incomplete.');
    }

    if (configured === 'cloudinary') {
      if (this.isCloudinaryEnabled()) return 'cloudinary';
      throw new Error(
        'STORAGE_PROVIDER=cloudinary is set, but CLOUDINARY_* environment variables are incomplete.'
      );
    }

    if (configured === 'local') {
      return 'local';
    }

    // Auto-detect based on whichever cloud credentials exist in .env
    if (this.isCloudinaryEnabled()) return 'cloudinary';
    if (this.isR2Enabled()) return 'r2';
    return 'local';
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

  private static ensureCloudinaryConfigured(): void {
    if (!this.cloudinaryConfigured) {
      const env = EnvConfig.get();
      cloudinary.config({
        cloud_name: env.CLOUDINARY_CLOUD_NAME,
        api_key: env.CLOUDINARY_API_KEY,
        api_secret: env.CLOUDINARY_API_SECRET,
        secure: true
      });
      this.cloudinaryConfigured = true;
    }
  }

  private static async uploadToR2(
    buffer: Buffer,
    subfolder: string,
    filename: string,
    contentType: string
  ): Promise<string> {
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

  private static async uploadToCloudinary(
    buffer: Buffer,
    subfolder: string,
    filename: string
  ): Promise<string> {
    this.ensureCloudinaryConfigured();
    const env = EnvConfig.get();
    const rootFolder = (env.CLOUDINARY_FOLDER || 'meldi-krupa-safa').replace(/^\/+|\/+$/g, '');
    const publicId = path.parse(filename).name;

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `${rootFolder}/${subfolder}`,
          public_id: publicId,
          resource_type: 'image',
          format: 'webp',
          overwrite: false
        },
        (error, result) => {
          if (error || !result?.secure_url) {
            return reject(error || new Error('Cloudinary upload failed without secure_url'));
          }
          resolve(result.secure_url);
        }
      );

      uploadStream.end(buffer);
    });
  }

  private static async uploadToLocal(
    buffer: Buffer,
    subfolder: string,
    filename: string
  ): Promise<string> {
    const uploadDir = path.resolve('public', 'uploads', subfolder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const targetPath = path.join(uploadDir, filename);
    await fs.promises.writeFile(targetPath, buffer);
    return `/uploads/${subfolder}/${filename}`;
  }

  /**
   * Uploads an image buffer to Cloudinary, Cloudflare R2, or local disk based on .env config.
   */
  static async uploadBuffer(
    buffer: Buffer,
    subfolder: string,
    filename: string,
    contentType: string = 'image/webp'
  ): Promise<string> {
    const provider = this.getActiveProvider();

    if (provider === 'cloudinary') {
      return this.uploadToCloudinary(buffer, subfolder, filename);
    }

    if (provider === 'r2') {
      return this.uploadToR2(buffer, subfolder, filename, contentType);
    }

    return this.uploadToLocal(buffer, subfolder, filename);
  }

  /**
   * Deletes an uploaded file from Cloudinary, Cloudflare R2, or local disk.
   */
  static async deleteFile(fileUrl: string): Promise<void> {
    if (!fileUrl) return;

    try {
      const env = EnvConfig.get();
      const r2BaseUrl = env.R2_PUBLIC_URL ? env.R2_PUBLIC_URL.replace(/\/+$/, '') : '';

      if (this.isCloudinaryEnabled() && fileUrl.includes('res.cloudinary.com')) {
        this.ensureCloudinaryConfigured();
        const rootFolder = (env.CLOUDINARY_FOLDER || 'meldi-krupa-safa').replace(/^\/+|\/+$/g, '');
        const marker = `/${rootFolder}/`;
        const idx = fileUrl.indexOf(marker);
        if (idx !== -1) {
          const withExt = fileUrl.slice(idx + 1);
          const publicId = withExt.replace(/\.[^/.]+$/, '');
          await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
        }
        return;
      }

      if (this.isR2Enabled() && r2BaseUrl && fileUrl.startsWith(r2BaseUrl)) {
        const key = fileUrl.slice(r2BaseUrl.length + 1);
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
