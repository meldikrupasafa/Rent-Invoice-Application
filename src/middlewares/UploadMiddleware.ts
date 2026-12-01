import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
const { BadRequestError } = require('../utils/AppError');
const StorageService = require('../services/StorageService');

export interface ICustomMulterRequest extends Request {
  processedFileUrls?: string[];
  processedFileUrl?: string;
}

export class UploadMiddleware {
  private static async processAndUpload(
    buffer: Buffer,
    subfolder: string,
    maxDimension: number,
    effort?: number
  ): Promise<string> {
    const filename = `${subfolder}-${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;
    const webpOptions = effort !== undefined ? { quality: 80, effort } : { quality: 80 };
    const processedBuffer = await sharp(buffer)
      .resize({
        width: maxDimension,
        height: maxDimension,
        fit: 'inside',
        withoutEnlargement: true
      })
      .webp(webpOptions)
      .toBuffer();

    return StorageService.uploadBuffer(processedBuffer, subfolder, filename, 'image/webp');
  }

  static getMulter(destinationSubfolder: string = 'general', maxCount: number = 4) {
    const storage = multer.memoryStorage();

    const fileFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
      const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
        cb(null, true);
      } else {
        cb(new BadRequestError('Only JPG, PNG, and WebP image files are allowed!') as any);
      }
    };

    const upload = multer({
      storage,
      fileFilter,
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit per file
        files: maxCount
      }
    });

    return {
      array: (fieldName: string) => [
        upload.array(fieldName, maxCount),
        async (req: ICustomMulterRequest, _res: Response, next: NextFunction) => {
          if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
            return next();
          }

          try {
            req.processedFileUrls = [];
            const files = req.files as Express.Multer.File[];
            for (const file of files.slice(0, maxCount)) {
              const fileUrl = await UploadMiddleware.processAndUpload(
                file.buffer,
                destinationSubfolder,
                1000,
                4
              );
              req.processedFileUrls.push(fileUrl);
            }
            next();
          } catch (error) {
            next(error);
          }
        }
      ],
      single: (fieldName: string) => [
        upload.single(fieldName),
        async (req: ICustomMulterRequest, _res: Response, next: NextFunction) => {
          if (!req.file) {
            return next();
          }

          try {
            req.processedFileUrl = await UploadMiddleware.processAndUpload(
              req.file.buffer,
              destinationSubfolder,
              1200
            );
            next();
          } catch (error) {
            next(error);
          }
        }
      ]
    };
  }
}

module.exports = UploadMiddleware;
