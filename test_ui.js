// test_ui.js
const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch({headless: true});
  const page = await browser.newPage();
  await page.goto('http://localhost:4200', {waitUntil: 'networkidle2'});

  // Check that DataGrid exists
  const grid = await page.$('.MuiDataGrid-root');
  if (!grid) {
    console.error('DataGrid not found');
    process.exit(1);
  }
  // Verify font color is black (rgb(0, 0, 0) or #000)
  const color = await page.evaluate(el => getComputedStyle(el).color, grid);
  if (color !== 'rgb(0, 0, 0)') {
    console.error('Table font color is not black:', color);
    process.exit(1);
  }
  // Check chart container exists
  const chart = await page.$('.chart-container');
  if (!chart) {
    console.error('Chart container not found');
    process.exit(1);
  }
  // Check table card (kpi-card) exists
  const card = await page.$('.kpi-card');
  if (!card) {
    console.error('KPI card not found');
    process.exit(1);
  }
  // Success
  console.log('All UI checks passed');
  await browser.close();
})();
