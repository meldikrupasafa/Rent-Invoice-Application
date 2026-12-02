import ejs from 'ejs';
import path from 'path';
import fs from 'fs';
import puppeteer from 'puppeteer';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
const DateFormatter = require('../utils/DateFormatter');
const CurrencyFormatter = require('../utils/CurrencyFormatter');

export class PdfService {
  private businessRepo: any;
  private templatePath: string;
  private logoPath: string;

  constructor(businessProfileRepository: any) {
    this.businessRepo = businessProfileRepository;
    this.templatePath = path.resolve('src', 'views', 'pages', 'invoices', 'print-template.ejs');
    this.logoPath = path.resolve('public', 'icons', 'icon-192x192.png');
  }

  async renderInvoiceHtml(invoice: any): Promise<string> {
    const business = await this.businessRepo.getProfile();

    let logoDataUri = '';
    try {
      if (fs.existsSync(this.logoPath)) {
        const logoBuffer = fs.readFileSync(this.logoPath);
        logoDataUri = `data:image/png;base64,${logoBuffer.toString('base64')}`;
      }
    } catch (_) {}

    return ejs.renderFile(this.templatePath, {
      invoice,
      business,
      logoDataUri,
      DateFormatter,
      CurrencyFormatter
    });
  }

  async generatePdfBuffer(invoice: any): Promise<Buffer> {
    try {
      return await this.generateWithPuppeteer(invoice);
    } catch (puppeteerErr: any) {
      console.warn(
        '⚠️ Puppeteer PDF generation unavailable, falling back to native PDFKit engine:',
        puppeteerErr?.message || puppeteerErr
      );
      return await this.generateWithPdfKit(invoice);
    }
  }

  private async generateWithPuppeteer(invoice: any): Promise<Buffer> {
    const html = await this.renderInvoiceHtml(invoice);

    const launchOptions: any = {
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
    };

    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      launchOptions.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    }

    const browser = await puppeteer.launch(launchOptions);

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'load' });

      const pdfUint8Array = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '10mm',
          right: '10mm',
          bottom: '10mm',
          left: '10mm'
        }
      });

      return Buffer.from(pdfUint8Array);
    } finally {
      await browser.close();
    }
  }

  private async resolveImageToPngBuffer(src: string | null | undefined): Promise<Buffer | null> {
    if (!src) return null;

    try {
      let rawBuffer: Buffer | null = null;

      if (src.startsWith('http://') || src.startsWith('https://')) {
        const res = await fetch(src, { signal: AbortSignal.timeout(3000) });
        if (res.ok) {
          rawBuffer = Buffer.from(await res.arrayBuffer());
        }
      } else if (src.startsWith('/assets/')) {
        const filePath = path.resolve(src.replace(/^\/+/, ''));
        if (fs.existsSync(filePath)) {
          rawBuffer = await fs.promises.readFile(filePath);
        }
      } else if (src.startsWith('/')) {
        const publicPath = path.resolve('public', src.replace(/^\/+/, ''));
        if (fs.existsSync(publicPath)) {
          rawBuffer = await fs.promises.readFile(publicPath);
        }
      } else if (fs.existsSync(src)) {
        rawBuffer = await fs.promises.readFile(src);
      }

      if (!rawBuffer) return null;

      return await sharp(rawBuffer)
        .resize({ width: 120, height: 120, fit: 'cover' })
        .png()
        .toBuffer();
    } catch {
      return null;
    }
  }

  async generateWithPdfKit(invoice: any): Promise<Buffer> {
    const business = await this.businessRepo.getProfile();
    const fallbackLogo = fs.existsSync(this.logoPath)
      ? this.logoPath
      : path.resolve('assets', 'logo.jpg');
    const logoBuffer = await this.resolveImageToPngBuffer(fallbackLogo);

    const items: any[] = Array.isArray(invoice.items) ? invoice.items : [];
    const itemPhotos = await Promise.all(
      items.map((item) => this.resolveImageToPngBuffer(item.photoSnapshot || '/assets/logo.jpg'))
    );

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 34 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageLeft = 34;
      const contentWidth = 595.28 - pageLeft * 2;
      const pageBottom = 841.89 - 40;
      let y = 34;

      const businessName = business?.businessName || 'MELDI KRUPA SAFA';
      const businessAddress = [
        business?.address,
        business?.city,
        business?.state,
        business?.country,
        'IN',
        business?.pincode
      ]
        .filter(Boolean)
        .join(', ');
      const contactLine = `Mo: ${business?.phonePrimary || ''}${business?.email ? `  •  Email: ${business.email}` : ''}`;

      doc.fillColor('#000000').font('Helvetica-Bold').fontSize(17).text(businessName, pageLeft, y, {
        width: 390
      });
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#333333')
        .text(businessAddress, pageLeft, y + 22, { width: 390 })
        .text(contactLine, pageLeft, doc.y + 2, { width: 390 });

      if (logoBuffer) {
        doc.image(logoBuffer, pageLeft + contentWidth - 58, y, { width: 58, height: 58 });
      }

      y = Math.max(doc.y, y + 62) + 12;

      const customer = invoice.customer;
      const customerName = customer?.fullName
        ? customer.fullName.toUpperCase()
        : 'WALK-IN CUSTOMER';
      const phones = [customer?.mobilePrimary, customer?.mobileSecondary]
        .filter(Boolean)
        .join(', ');
      const billingAddr = customer?.billingAddress || 'botad';
      const deliveryAddr = customer?.shippingAddress || billingAddr;

      const metaBoxWidth = 170;
      const metaBoxX = pageLeft + contentWidth - metaBoxWidth;
      const infoStartY = y;

      doc
        .fillColor('#000000')
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(`To, ${customerName}`, pageLeft, y, { width: contentWidth - metaBoxWidth - 15 });
      doc
        .font('Helvetica')
        .fontSize(9)
        .text(`Mobile: ${phones}`, { width: contentWidth - metaBoxWidth - 15 })
        .text(`Address: ${billingAddr}`, { width: contentWidth - metaBoxWidth - 15 })
        .text(`Delivery: ${deliveryAddr}`, { width: contentWidth - metaBoxWidth - 15 });

      const infoEndY = doc.y;

      doc.lineWidth(0.8).rect(metaBoxX, infoStartY, metaBoxWidth, 42).stroke('#000000');
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .text(String(invoice.invoiceNumber || ''), metaBoxX + 8, infoStartY + 7, {
          width: metaBoxWidth - 16
        });
      doc
        .font('Helvetica')
        .fontSize(9)
        .text(
          `Date: ${DateFormatter.toDisplayDate(invoice.entryDate)}`,
          metaBoxX + 8,
          infoStartY + 24,
          { width: metaBoxWidth - 16 }
        );

      y = Math.max(infoEndY, infoStartY + 46) + 12;

      const cols = [
        { label: 'SR', width: 24, align: 'center' as const },
        { label: 'PRODUCT', width: 68, align: 'left' as const },
        { label: 'PHOTO', width: 48, align: 'center' as const },
        { label: 'DESCRIPTION', width: 96, align: 'left' as const },
        { label: 'DELIVERY DATE', width: 76, align: 'left' as const },
        { label: 'RETURN', width: 76, align: 'left' as const },
        { label: 'QTY', width: 34, align: 'right' as const },
        { label: 'RATE', width: 50, align: 'right' as const },
        { label: 'TOTAL', width: 55.28, align: 'right' as const }
      ];

      const drawTableHeader = (headerY: number): number => {
        const headerHeight = 20;
        let x = pageLeft;
        doc.font('Helvetica-Bold').fontSize(7.8).fillColor('#000000');
        for (const col of cols) {
          doc.lineWidth(0.7).rect(x, headerY, col.width, headerHeight).stroke('#000000');
          doc.text(col.label, x + 3, headerY + 6, {
            width: col.width - 6,
            align: 'center'
          });
          x += col.width;
        }
        return headerY + headerHeight;
      };

      y = drawTableHeader(y);

      items.forEach((item, idx) => {
        const desc = String(item.description || '');
        const deliveryStr = DateFormatter.toDisplayDateTime(item.deliveryDateTime) || '-';
        const returnStr = DateFormatter.toDisplayDateTime(item.returnDateTime) || '-';

        doc.font('Helvetica').fontSize(8);
        const descH = doc.heightOfString(desc, { width: cols[3].width - 6 });
        const delH = doc.heightOfString(deliveryStr, { width: cols[4].width - 6 });
        const retH = doc.heightOfString(returnStr, { width: cols[5].width - 6 });
        const photoH = itemPhotos[idx] ? 38 : 14;
        const rowHeight = Math.max(photoH + 8, descH + 10, delH + 10, retH + 10, 26);

        if (y + rowHeight > pageBottom - 140) {
          doc.addPage();
          y = 34;
          y = drawTableHeader(y);
        }

        const values = [
          String(idx + 1),
          String(item.productCodeSnapshot || ''),
          '',
          desc,
          deliveryStr,
          returnStr,
          String(item.quantity || 1),
          parseFloat(item.rate || 0).toFixed(2),
          parseFloat(item.totalAmount || 0).toFixed(2)
        ];

        let x = pageLeft;
        cols.forEach((col, cIdx) => {
          doc.lineWidth(0.7).rect(x, y, col.width, rowHeight).stroke('#000000');

          if (cIdx === 2 && itemPhotos[idx]) {
            const imgSize = Math.min(34, rowHeight - 6);
            const imgX = x + (col.width - imgSize) / 2;
            const imgY = y + (rowHeight - imgSize) / 2;
            doc.image(itemPhotos[idx]!, imgX, imgY, { width: imgSize, height: imgSize });
          } else {
            const isBold = cIdx === 1 || cIdx === 8;
            doc
              .font(isBold ? 'Helvetica-Bold' : 'Helvetica')
              .fontSize(8)
              .fillColor('#000000')
              .text(values[cIdx], x + 3, y + 6, {
                width: col.width - 6,
                align: col.align
              });
          }

          x += col.width;
        });

        y += rowHeight;
      });

      if (y + 90 > pageBottom) {
        doc.addPage();
        y = 34;
      }

      const leftBoxW = 263.64;
      const labelW = 169.36;
      const qtyW = 34;
      const amtW = 60.28;
      const rowH = 18;
      const totalsH = rowH * 4;

      doc.lineWidth(0.7).rect(pageLeft, y, leftBoxW, totalsH).stroke('#000000');
      doc
        .font('Helvetica-Bold')
        .fontSize(9)
        .text(
          `Received Amt: ${Math.round(parseFloat(invoice.advanceAmount || 0))}`,
          pageLeft + 8,
          y + totalsH - 16,
          { width: leftBoxW - 16 }
        );

      const totalQty = items.reduce((s, i) => s + (i.quantity || 1), 0).toFixed(2);
      const rightStartX = pageLeft + leftBoxW;

      doc.rect(rightStartX, y, labelW, rowH).stroke('#000000');
      doc.rect(rightStartX + labelW, y, qtyW, rowH).stroke('#000000');
      doc.rect(rightStartX + labelW + qtyW, y, amtW, rowH).stroke('#000000');
      doc
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text('TOTAL', rightStartX + 4, y + 5, { width: labelW - 8, align: 'right' });
      doc
        .font('Helvetica')
        .text(totalQty, rightStartX + labelW + 3, y + 5, { width: qtyW - 6, align: 'right' });
      doc
        .font('Helvetica-Bold')
        .text(
          parseFloat(invoice.subTotal || 0).toFixed(2),
          rightStartX + labelW + qtyW + 4,
          y + 5,
          { width: amtW - 8, align: 'right' }
        );

      const r2Y = y + rowH;
      doc.rect(rightStartX, r2Y, labelW + qtyW, rowH).stroke('#000000');
      doc.rect(rightStartX + labelW + qtyW, r2Y, amtW, rowH).stroke('#000000');
      doc
        .font('Helvetica')
        .fontSize(8.5)
        .text('Discount', rightStartX + 4, r2Y + 5, {
          width: labelW + qtyW - 8,
          align: 'right'
        });
      doc.text(
        parseFloat(invoice.discountValue || 0).toFixed(2),
        rightStartX + labelW + qtyW + 4,
        r2Y + 5,
        { width: amtW - 8, align: 'right' }
      );

      const r3Y = y + rowH * 2;
      doc.rect(rightStartX, r3Y, labelW + qtyW, rowH).stroke('#000000');
      doc.rect(rightStartX + labelW + qtyW, r3Y, amtW, rowH).stroke('#000000');
      doc.text(`Advance(${invoice.paymentMode || 'CASH IN HAND'})`, rightStartX + 4, r3Y + 5, {
        width: labelW + qtyW - 8,
        align: 'right'
      });
      doc.text(
        parseFloat(invoice.advanceAmount || 0).toFixed(2),
        rightStartX + labelW + qtyW + 4,
        r3Y + 5,
        { width: amtW - 8, align: 'right' }
      );

      const r4Y = y + rowH * 3;
      doc.rect(rightStartX, r4Y, labelW + qtyW, rowH).stroke('#000000');
      doc.rect(rightStartX + labelW + qtyW, r4Y, amtW, rowH).stroke('#000000');
      doc.font('Helvetica-Bold').text('Outstanding', rightStartX + 4, r4Y + 5, {
        width: labelW + qtyW - 8,
        align: 'right'
      });
      doc.text(
        parseFloat(invoice.pendingAmount || 0).toFixed(2),
        rightStartX + labelW + qtyW + 4,
        r4Y + 5,
        { width: amtW - 8, align: 'right' }
      );

      y += totalsH + 18;

      if (y + 100 > pageBottom) {
        doc.addPage();
        y = 34;
      }

      doc
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text(
          'Received the above goods under the terms & conditions mentioned below.',
          pageLeft,
          y,
          { width: contentWidth - 60 }
        );
      doc.text('E. & O. E.', pageLeft + contentWidth - 60, y, { width: 60, align: 'right' });

      y += 38;

      doc
        .font('Helvetica')
        .fontSize(8.5)
        .text(`for ${businessName.toLowerCase()}`, pageLeft + contentWidth / 2, y - 14, {
          width: contentWidth / 2,
          align: 'right'
        });

      doc.font('Helvetica-Bold').fontSize(9.5).text("Receiver's Signature", pageLeft, y);
      doc.text('Authorized Signatory', pageLeft + contentWidth / 2, y, {
        width: contentWidth / 2,
        align: 'right'
      });

      y += 28;

      doc
        .moveTo(pageLeft, y)
        .lineTo(pageLeft + contentWidth, y)
        .lineWidth(0.7)
        .stroke('#000000');
      y += 6;
      doc.font('Helvetica').fontSize(8).fillColor('#444444');
      doc.text(`Prepared by: ${businessName.toLowerCase()}`, pageLeft, y);
      doc.text(
        'This is a Computer generated document and does not require any signature',
        pageLeft,
        y,
        { width: contentWidth, align: 'right' }
      );

      doc.end();
    });
  }
}

module.exports = PdfService;
