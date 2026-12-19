import {test,expect} from '@playwright/test';
test('demo banking workflow',async({page})=>{
 await page.goto('/');
 await page.locator('#login button').click();
 await expect(page.locator('#dashboard')).toBeVisible();
 await page.locator('#amount').fill('100');
 await page.locator('#transaction button').click();
 await expect(page.locator('#status')).toContainText('İşlem tamamlandı');
 await page.locator('#type').selectOption('internal');
 await page.locator('#amount').fill('50');
 await page.locator('#transaction button').click();
 await expect(page.locator('#transfer-review')).toBeVisible();
 await page.locator('#review-cancel').click();
 await expect(page.locator('#combined-total')).toContainText('100.100');
 await page.locator('#transaction button').click();
 await page.locator('#review-confirm').click();
 await expect(page.locator('#status')).toContainText('Virman tamamlandı');
 await expect(page.locator('#combined-total')).toContainText('100.100');
 await page.locator('#account').selectOption('savings');
 await expect(page.locator('#balance')).toContainText('50,00');
 await page.locator('#freeze').click();
 await expect(page.locator('#card-status')).toContainText('donduruldu');
 await page.reload();
 await page.locator('#login button').click();
 await page.locator('#account').selectOption('savings');
 await expect(page.locator('#balance')).toContainText('50,00');
 await expect(page.locator('#card-status')).toContainText('donduruldu');
});
test('mobile layout and screenshot',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.locator('#login button').click();
 await expect(page.locator('#dashboard')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.screenshot({path:'screenshots/mobile.png',fullPage:true});
});
test('desktop screenshot',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.goto('/');
 await page.locator('#login button').click();
 await expect(page.locator('#balance')).toContainText('100.000');
 await page.screenshot({path:'screenshots/desktop.png',fullPage:true});
});

test('English language and persistence',async({page})=>{
 await page.goto('/');
 await page.locator('#login button').click();
 await page.locator('#language').click();
 await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.locator('#amount').fill('100');
 await page.locator('#transaction button').click();
 await expect(page.locator('#status')).toContainText('Transaction completed');
 await expect(page.locator('#history')).toContainText('Deposit');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('lang','en');
});
