const { join } = require('path');

/** @type {import("puppeteer").Configuration} */
module.exports =
  process.platform === 'linux' || process.env.RENDER
    ? { cacheDirectory: join(__dirname, '.cache', 'puppeteer') }
    : {};
