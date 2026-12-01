import ejs from 'ejs';
import path from 'path';
import fs from 'fs';
import puppeteer from 'puppeteer';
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
}

module.exports = PdfService;
