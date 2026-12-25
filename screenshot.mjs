import { chromium } from 'playwright';

// Mock data – today is 2026-12-25
const MOCK_DATA = {
  state: {
    groups: [
      { id: 'g1', name: 'Arbeit',   emoji: '💼', color: '#6366f1' },
      { id: 'g2', name: 'Uni',      emoji: '🎓', color: '#8b5cf6' },
      { id: 'g3', name: 'Fussball', emoji: '⚽', color: '#22c55e' },
    ],
    persons: [
      { id: 'p1', name: 'Max Mustermann', note: '', groupIds: ['g1'],      rhythmDays: 14 },
      { id: 'p2', name: 'Anna Mueller',   note: '', groupIds: ['g2','g1'], rhythmDays: 7  },
      { id: 'p3', name: 'Lisa Schmidt',   note: '', groupIds: ['g3'],      rhythmDays: 21 },
      { id: 'p4', name: 'Tom Weber',      note: '', groupIds: ['g1'],      rhythmDays: 30 },
      { id: 'p5', name: 'Sarah Fischer',  note: '', groupIds: ['g2'],      rhythmDays: 14, birthday: '12-25' },
    ],
    meetings: [
      { id: 'm1', date: '2026-12-10', personIds: ['p2'],      type: 'getroffen',   activity: 'Kaffee' },
      { id: 'm2', date: '2026-12-15', personIds: ['p1','p4'], type: 'getroffen',   activity: 'Lunch' },
      { id: 'm3', date: '2026-11-20', personIds: ['p3'],      type: 'telefoniert', activity: '' },
      { id: 'm4', date: '2026-12-20', personIds: ['p5'],      type: 'geschrieben', activity: '' },
    ],
  },
  version: 0,
};

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport:        { width: 390, height: 844 }, // iPhone 14
  deviceScaleFactor: 3,
  hasTouch:        true,
  isMobile:        true,
  colorScheme:     'dark',
  userAgent:       'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
});

// Inject mock data before page load
await context.addInitScript((data) => {
  localStorage.setItem('friends-tracker-v1', JSON.stringify(data));
}, MOCK_DATA);

const page = await context.newPage();
await page.goto('http://localhost:5176');
await page.waitForLoadState('networkidle');
await page.waitForTimeout(500);

await page.screenshot({ path: 'screenshot-home.png', fullPage: false });
console.log('✓ screenshot-home.png saved');

await browser.close();
