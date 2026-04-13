// Playwright Demo Script
// Purpose: Opens and demonstrates Playwright documentation page

const { chromium } = require('playwright');

async function openPlaywrightDocs(options = {}) {
  // Configuration with defaults
  const config = {
    headless: options.headless !== undefined ? options.headless : true,
    timeout: options.timeout || 30000,
    screenshotPath: options.screenshotPath || 'playwright-docs-screenshot.png',
    url: options.url || 'https://playwright.dev/'
  };

  let browser = null;
  
  try {
    // Validate URL
    if (!config.url.startsWith('http')) {
      throw new Error('Invalid URL: URL must start with http or https');
    }

    // Launch browser in headless mode
    console.log('Launching browser...');
    browser = await chromium.launch({ 
      headless: config.headless 
    });
    
    // Create a new context with timeout settings
    const context = await browser.newContext();
    
    // Create a new page with timeout
    const page = await context.newPage();
    page.setDefaultTimeout(config.timeout);
    
    console.log(`Navigating to ${config.url}...`);
    
    // Navigate to URL with proper timeout and error handling
    try {
      await page.goto(config.url, {
        waitUntil: 'networkidle'
      });
    } catch (navError) {
      if (navError.message.includes('net::ERR_NAME_NOT_RESOLVED')) {
        throw new Error('Network error: Unable to resolve hostname. Check your internet connection.');
      }
      throw navError;
    }
    
    // Get the page title
    const title = await page.title();
    console.log(`✓ Page loaded successfully. Title: ${title}`);
    
    // Assertion: Verify page title contains "Playwright"
    if (!title.toLowerCase().includes('playwright')) {
      throw new Error(`Assertion failed: Expected page title to contain "Playwright", but got "${title}"`);
    }
    console.log('✓ Assertion passed: Page title contains "Playwright"');
    
    // Take a screenshot for demo
    await page.screenshot({ path: config.screenshotPath });
    console.log(`✓ Screenshot saved as ${config.screenshotPath}`);
    
    // Wait for main content to be visible
    console.log('Waiting for main content...');
    await page.waitForLoadState('domcontentloaded');
    
    // Get page content statistics
    const headings = await page.locator('h1').allTextContents();
    const links = await page.locator('a').count();
    
    console.log(`✓ Found ${headings.length} h1 heading(s) on the page`);
    console.log(`✓ Found ${links} link(s) on the page`);
    
    if (headings.length > 0) {
      console.log(`  Main heading: ${headings[0].substring(0, 60)}`);
    }
    
    // Assertion: Verify at least one h1 heading exists
    if (headings.length === 0) {
      throw new Error('Assertion failed: Expected at least one h1 heading on the page');
    }
    console.log('✓ Assertion passed: At least one h1 heading found on the page');
    
    // Assertion: Verify sufficient navigation links are present
    if (links < 5) {
      throw new Error(`Assertion failed: Expected at least 5 links on the page, but found only ${links}`);
    }
    console.log(`✓ Assertion passed: Found ${links} links on the page (expected at least 5)`);
    
    // Assertion: Verify we're on the correct domain
    const currentUrl = page.url();
    if (!currentUrl.includes('playwright.dev')) {
      throw new Error(`Assertion failed: Expected URL to contain "playwright.dev", but got "${currentUrl}"`);
    }
    console.log(`✓ Assertion passed: Current URL is on correct domain (${currentUrl})`);
    
    // Assertion: Verify page has proper meta tags and accessibility attributes
    const htmlLang = await page.locator('html').getAttribute('lang');
    const metaDescription = await page.locator('meta[name="description"]').getAttribute('content');
    
    if (!htmlLang) {
      throw new Error('Assertion failed: Expected html element to have lang attribute for accessibility');
    }
    console.log(`✓ Assertion passed: Page has lang attribute set to "${htmlLang}"`);
    
    if (!metaDescription || metaDescription.trim().length === 0) {
      throw new Error('Assertion failed: Expected page to have meta description tag for SEO');
    }
    console.log(`✓ Assertion passed: Page has valid meta description: "${metaDescription.substring(0, 50)}..."`);
    
    // Assertion: Verify interactive elements (buttons) exist with proper accessibility
    const buttons = await page.locator('button').count();
    const buttonsWithLabels = await page.locator('button[aria-label], button:has(:text)').count();
    
    if (buttons === 0) {
      throw new Error('Assertion failed: Expected page to contain at least one button element for user interaction');
    }
    console.log(`✓ Assertion passed: Found ${buttons} button(s) on the page`);
    
    if (buttonsWithLabels === 0) {
      throw new Error('Assertion failed: Expected buttons to have proper accessibility labels or text content');
    }
    console.log(`✓ Assertion passed: Found ${buttonsWithLabels} button(s) with proper accessibility labels or text content`);
    
    console.log('\n✓ Playwright demo completed successfully!');
    console.log('✓ All assertions passed!');
    return { success: true, pageTitle: title, headingCount: headings.length };
  } catch (error) {
    console.error('✗ Error during Playwright demo:', error.message);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = { openPlaywrightDocs };