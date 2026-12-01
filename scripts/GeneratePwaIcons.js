const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

class GeneratePwaIcons {
  static async run() {
    const inputPath = path.resolve('assets', 'logo.jpg');
    const outputDir = path.resolve('public', 'icons');

    if (!fs.existsSync(inputPath)) {
      console.error(`Master logo not found at: ${inputPath}`);
      return;
    }

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
    console.log('🎨 Generating PWA app icons from assets/logo.jpg...');

    for (const size of sizes) {
      const outputPath = path.join(outputDir, `icon-${size}x${size}.png`);
      await sharp(inputPath)
        .resize(size, size, { fit: 'cover' })
        .png({ quality: 90 })
        .toFile(outputPath);
      console.log(`Generated: icon-${size}x${size}.png`);
    }

    // Maskable Icon with padding
    const maskablePath = path.join(outputDir, 'maskable-icon.png');
    await sharp(inputPath)
      .resize(400, 400, { fit: 'contain' })
      .extend({
        top: 56,
        bottom: 56,
        left: 56,
        right: 56,
        background: '#8B1D2C'
      })
      .png({ quality: 90 })
      .toFile(maskablePath);
    console.log('Generated: maskable-icon.png');

    console.log('✅ All PWA Icons generated successfully!');
  }
}

GeneratePwaIcons.run().catch(console.error);
