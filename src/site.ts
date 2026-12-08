// Every setting the team may need to change lives here.
export const SITE = {
  url: '', // live address, no trailing slash, e.g. 'https://traderoute.example'
  name: 'Trade Route Malayalam',
  short: 'Trade Route',
  tagline: 'Free trading education in Malayalam',
  whatsapp: '919809909009',
  whatsappDisplay: '+91 98099 09009',
  whatsapp2Display: '+91 85477 66873',
  whatsapp2: '918547766873',
  youtube: 'https://www.youtube.com/@traderoutemalayalam',
  youtubeChannelId: 'UCyrack5U7n2JsV33xaHcgsg',
  whatsappChannel: 'https://whatsapp.com/channel/0029VasclWy5PO0sbls2zA3T',
  telegram: 'https://t.me/Trade_Route_Malayalam',
  instagram: 'https://www.instagram.com/traderoutementor',
  classTime: { hour: 20, minute: 0, tz: 'Asia/Kolkata', days: [1, 2, 3, 4, 5] }, // Mon to Fri, 8 PM IST
  // Google Sheet tabs published as CSV (File > Share > Publish to web > CSV). Empty = page shows its empty state.
  sheets: { results: '', winners: '' },
  // Optional form endpoint (Google Apps Script web app, Formspree, etc.) that also stores each sign-up.
  signupEndpoint: '',
  mentor: { name: '', role: 'Lead mentor', photo: '', bio: '' }, // photo: path under public/, e.g. '/img/mentor.jpg'
};

export const CHAMP = {
  starts: '2027-01-01T00:00:00+05:30',
  pool: '$1,650',
  winners: 20,
  tiers: [
    { place: '1st', prize: '$500', n: 1, paid: 'Trade Route wallet' },
    { place: '2nd', prize: '$350', n: 1, paid: 'Trade Route wallet' },
    { place: '3rd', prize: '$150', n: 1, paid: 'Trade Route wallet' },
    { place: '4th to 5th', prize: '$50 each', n: 2, paid: 'Trade Route wallet' },
    { place: '6th to 10th', prize: '$50 each', n: 5, paid: 'Exness Dollars (EXD), Exness accounts only' },
    { place: '11th to 20th', prize: '$30 each', n: 10, paid: 'Exness Dollars (EXD), Exness accounts only' },
  ],
};

export const NAV = [
  ['/learn', 'Courses'], ['/live', 'Live classes'], ['/championship', 'Championship'], ['/results', 'Results'],
  ['/community', 'Community'], ['/about', 'About'],
];
