/* ============================================================
   WeavrCRM — Application
   Vanilla JS SPA · hash router · localStorage persistence
   ============================================================ */
'use strict';

/* ---------- Icons ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  inbox: '<path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M3 13h5l2 3h4l2-3h5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  tasks: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-8 8H7l-4 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/><path d="M8 11h8M8 14h5"/>',
  training: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>',
  users: '<path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20"/><circle cx="9" cy="7" r="3.5"/><path d="M22 20v-1.5a4 4 0 0 0-3-3.85M16 3.65a3.5 3.5 0 0 1 0 6.7"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  report: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v1"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 13h3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.1A1.7 1.7 0 0 0 8.98 19.3a1.7 1.7 0 0 0-1.87.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.62 15 1.7 1.7 0 0 0 3.06 14H3v-4h.1A1.7 1.7 0 0 0 4.7 8.98a1.7 1.7 0 0 0-.34-1.87l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9.06 4.62 1.7 1.7 0 0 0 10 3.06V3h4v.1a1.7 1.7 0 0 0 1.02 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06 2.83 2.83-.06.06a1.7 1.7 0 0 0-.34 1.87 1.7 1.7 0 0 0 1.56 1.03H21v4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>',
  more: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v5M14 11v5"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
  dollar: '<path d="M12 2v20M17 6.5C17 4.6 14.8 3.5 12 3.5S7 4.6 7 6.5s2 3 5 3.5 5 1.5 5 3.5-2.2 3-5 3-5-1.1-5-3"/>',
  userplus: '<path d="M15 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20"/><circle cx="8.5" cy="7" r="3.5"/><path d="M19 8v6M22 11h-6"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3"/>',
  star: '<path d="m12 3 2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.3 9.4l6-.9z"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4zM20 4h-3a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h3z"/>',
  award: '<circle cx="12" cy="8" r="5"/><path d="m8.5 12-2 9 5.5-3 5.5 3-2-9"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="m5 13 4 4L19 7"/>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3M21 12h-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>'
};
function icon(name, size = 18) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* ---------- Utilities ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const money = (n) => '$' + Number(n).toLocaleString('en-US');
const initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const AV_COLORS = [
  ['#c6ff00', '#7aa800'], ['#7fd1ff', '#3f8fb8'], ['#ffcf5c', '#c78f1e'],
  ['#ff9ec4', '#c25283'], ['#a99bff', '#6b5fc4'], ['#7ee2a8', '#3f9e6c']
];
function avatar(name, small = false) {
  let hash = 0; for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  const [a, b] = AV_COLORS[hash % AV_COLORS.length];
  const size = small ? 28 : 34;
  return `<span class="avatar" style="width:${size}px;height:${size}px;background:linear-gradient(135deg,${a},${b});color:#0a0d06;border-color:transparent;font-size:${small ? 10 : 11}px">${esc(initials(name))}</span>`;
}
function toast(msg, type = 'accent') {
  const el = document.createElement('div');
  el.className = 'toast';
  el.style.borderLeftColor = type === 'bad' ? 'var(--bad)' : type === 'good' ? 'var(--good)' : 'var(--accent)';
  el.innerHTML = `${icon(type === 'bad' ? 'close' : 'check', 16)}<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 3200);
}

/* ---------- Data store ---------- */
const STORE_KEY = 'weavrcrm_v1';
const defaults = () => ({
  contacts: [
    { id: 'c1', name: 'Sarah Mitchell', company: 'Northwind Co.', email: 'sarah@northwind.co', phone: '+1 415 555 0132', status: 'Customer', tag: 'VIP' },
    { id: 'c2', name: 'James Okoro', company: 'Vertex Labs', email: 'james@vertexlabs.io', phone: '+234 802 555 0199', status: 'Lead', tag: 'Hot' },
    { id: 'c3', name: 'Emily Chen', company: 'Lumen Studio', email: 'emily@lumen.studio', phone: '+1 628 555 0177', status: 'Customer', tag: 'Active' },
    { id: 'c4', name: 'David Ochieng', company: 'Kite Ventures', email: 'david@kite.vc', phone: '+254 712 555 0144', status: 'Prospect', tag: 'New' },
    { id: 'c5', name: 'Priya Nair', company: 'Orbit Systems', email: 'priya@orbit.systems', phone: '+91 98200 55512', status: 'Customer', tag: 'Active' },
    { id: 'c6', name: 'Marcus Bell', company: 'Atlas Group', email: 'marcus@atlas.group', phone: '+44 7700 555112', status: 'Lead', tag: 'Warm' },
    { id: 'c7', name: 'Amina Yusuf', company: 'Saffron Ltd', email: 'amina@saffron.co', phone: '+971 50 555 0198', status: 'Prospect', tag: 'New' },
    { id: 'c8', name: 'Liam Carter', company: 'Everline', email: 'liam@everline.com', phone: '+1 212 555 0155', status: 'Customer', tag: 'VIP' }
  ],
  leads: [
    { id: 'l1', name: 'Sarah Mitchell', company: 'Northwind Co.', value: 24500, stage: 'New', owner: 'AK' },
    { id: 'l2', name: 'Marcus Bell', company: 'Atlas Group', value: 18200, stage: 'New', owner: 'AK' },
    { id: 'l3', name: 'Amina Yusuf', company: 'Saffron Ltd', value: 9600, stage: 'New', owner: 'JM' },
    { id: 'l4', name: 'James Okoro', company: 'Vertex Labs', value: 31200, stage: 'Qualified', owner: 'AK' },
    { id: 'l5', name: 'David Ochieng', company: 'Kite Ventures', value: 14500, stage: 'Qualified', owner: 'EC' },
    { id: 'l6', name: 'Priya Nair', company: 'Orbit Systems', value: 42800, stage: 'Proposal', owner: 'AK' },
    { id: 'l7', name: 'Emily Chen', company: 'Lumen Studio', value: 27500, stage: 'Proposal', owner: 'JM' },
    { id: 'l8', name: 'Liam Carter', company: 'Everline', value: 52000, stage: 'Won', owner: 'AK' },
    { id: 'l9', name: 'Grace Wambui', company: 'Pollen Inc.', value: 11800, stage: 'Won', owner: 'EC' }
  ],
  tasks: [
    { id: 't1', title: 'Follow up with Northwind on renewal', priority: 'high', due: 'Today', done: false, assignee: 'Alex Kimani' },
    { id: 't2', title: 'Send proposal to Orbit Systems', priority: 'high', due: 'Today', done: false, assignee: 'Alex Kimani' },
    { id: 't3', title: 'Schedule demo with Vertex Labs', priority: 'medium', due: 'Tomorrow', done: false, assignee: 'Grace Wambui' },
    { id: 't4', title: 'Update Q3 pipeline forecast', priority: 'medium', due: 'Tomorrow', done: false, assignee: 'Alex Kimani' },
    { id: 't5', title: 'Review onboarding checklist', priority: 'low', due: 'This week', done: false, assignee: 'James Mwangi' },
    { id: 't6', title: 'Weekly team sync', priority: 'low', due: 'This week', done: true, assignee: 'Alex Kimani' },
    { id: 't7', title: 'Archive closed deals', priority: 'low', due: 'This week', done: true, assignee: 'Grace Wambui' }
  ],
  inbox: [
    { id: 'm1', from: 'Sarah Mitchell', subject: 'Re: Renewal proposal', preview: 'Thanks Alex, the terms look good. Can we schedule a call this week?', time: '9:42 AM', unread: true, body: 'Hi Alex,\n\nThanks for sending over the renewal proposal. The terms look good to our team. Can we schedule a quick call this week to finalize the details?\n\nLooking forward to another great year together.\n\nBest,\nSarah' },
    { id: 'm2', from: 'James Okoro', subject: 'Demo follow-up — Vertex Labs', preview: 'The team really enjoyed the demo. We have a few questions about integration.', time: '8:15 AM', unread: true, body: 'Hello Alex,\n\nThe team really enjoyed the demo yesterday. We have a few questions about integration with our existing stack. Could you share the technical documentation?\n\nRegards,\nJames' },
    { id: 'm3', from: 'Emily Chen', subject: 'Invoice #INV-2041', preview: 'Please find the invoice attached. Payment terms are net 30.', time: 'Yesterday', unread: false, body: 'Hi,\n\nPlease find invoice #INV-2041 attached. Payment terms are net 30. Let me know if you need anything else.\n\nThanks,\nEmily' },
    { id: 'm4', from: 'David Ochieng', subject: 'Introduction to Kite Ventures', preview: 'Following up on our conversation at the conference last week.', time: 'Yesterday', unread: false, body: 'Hi Alex,\n\nFollowing up on our conversation at the conference last week. Id love to explore how WeavrCRM can support our growing sales team.\n\nCheers,\nDavid' },
    { id: 'm5', from: 'WeavrCRM Team', subject: 'Your weekly digest is ready', preview: 'Here is what happened in your workspace this week.', time: 'Mon', unread: false, body: 'Hello Alex,\n\nHere is what happened in your workspace this week: 12 new leads, 5 deals closed, and 3 tasks completed.\n\nKeep up the great work!\nThe WeavrCRM Team' },
    { id: 'm6', from: 'Priya Nair', subject: 'Contract signed!', preview: 'We have signed the contract. Excited to get started.', time: 'Mon', unread: false, body: 'Hi Alex,\n\nWe have signed the contract and sent it over. Excited to get started with the onboarding process.\n\nBest,\nPriya' },
    { id: 'm7', from: 'Marcus Bell', subject: 'Quick question about pricing', preview: 'Do you offer a discount for annual billing?', time: 'Fri', unread: false, body: 'Hey,\n\nDo you offer a discount for annual billing? We are comparing a few options internally.\n\nThanks,\nMarcus' }
  ],
  chatThreads: [
    { id: 'ch1', name: 'Grace Wambui', status: 'online', messages: [
      { author: 'Grace Wambui', text: 'Hey Alex, did you get a chance to review the Q3 forecast?', time: '9:30 AM', mine: false },
      { author: 'Me', text: 'Yes! Looks solid. I just have one note on the Orbit Systems deal.', time: '9:33 AM', mine: true },
      { author: 'Grace Wambui', text: 'Sure, what is it?', time: '9:34 AM', mine: false },
      { author: 'Me', text: 'Lets bump the value up to $42,800 — they expanded their team.', time: '9:36 AM', mine: true },
      { author: 'Grace Wambui', text: 'Great catch, updating it now.', time: '9:37 AM', mine: false }
    ]},
    { id: 'ch2', name: 'James Mwangi', status: 'online', messages: [
      { author: 'James Mwangi', text: 'Team sync in 10 minutes?', time: '10:02 AM', mine: false },
      { author: 'Me', text: 'Im there.', time: '10:03 AM', mine: true }
    ]},
    { id: 'ch3', name: 'Emily Chen', status: 'away', messages: [
      { author: 'Emily Chen', text: 'Thanks for the quick turnaround on the invoice!', time: 'Yesterday', mine: false },
      { author: 'Me', text: 'Of course, happy to help.', time: 'Yesterday', mine: true }
    ]},
    { id: 'ch4', name: 'Sales Team', status: 'online', messages: [
      { author: 'Grace Wambui', text: 'We hit 85% of the monthly target!', time: 'Yesterday', mine: false },
      { author: 'Me', text: 'Amazing work everyone 🎉', time: 'Yesterday', mine: true }
    ]}
  ],
  appointments: [
    { id: 'a1', title: 'Discovery call — Vertex Labs', date: '2026-11-30', time: '10:00 AM', with: 'James Okoro', type: 'call', color: '' },
    { id: 'a2', title: 'Proposal review — Orbit Systems', date: '2026-11-30', time: '02:30 PM', with: 'Priya Nair', type: 'meeting', color: 'blue' },
    { id: 'a3', title: 'Renewal discussion', date: '2026-12-01', time: '11:00 AM', with: 'Sarah Mitchell', type: 'call', color: '' },
    { id: 'a4', title: 'Team standup', date: '2026-12-01', time: '09:00 AM', with: 'Internal', type: 'meeting', color: 'amber' },
    { id: 'a5', title: 'Onboarding kickoff', date: '2026-12-03', time: '03:00 PM', with: 'Emily Chen', type: 'meeting', color: 'blue' },
    { id: 'a6', title: 'Check-in — Kite Ventures', date: '2026-12-04', time: '01:00 PM', with: 'David Ochieng', type: 'call', color: '' }
  ],
  notifications: [
    { id: 'n1', text: 'Sarah Mitchell replied to your email', time: '12 min ago', icon: 'mail' },
    { id: 'n2', text: 'New lead assigned: Marcus Bell', time: '1 hour ago', icon: 'userplus' },
    { id: 'n3', text: 'Deal won: Everline — $52,000', time: '3 hours ago', icon: 'award' },
    { id: 'n4', text: 'Your weekly report is ready', time: 'Yesterday', icon: 'report' }
  ],
  training: [
    { id: 'tr1', title: 'Advanced Sales Negotiation', desc: '8 lessons · 2h 15m', progress: 75, color: '#c6ff00', icon: 'trend' },
    { id: 'tr2', title: 'Product Fundamentals', desc: '12 lessons · 3h 40m', progress: 100, color: '#7fd1ff', icon: 'book' },
    { id: 'tr3', title: 'CRM Mastery for Managers', desc: '10 lessons · 2h 50m', progress: 40, color: '#ffcf5c', icon: 'target' },
    { id: 'tr4', title: 'Customer Success Essentials', desc: '6 lessons · 1h 30m', progress: 0, color: '#a99bff', icon: 'award' }
  ],
  budgets: [
    { id: 'b1', name: 'Sales & Marketing', spent: 18400, total: 25000 },
    { id: 'b2', name: 'Technology & Tools', spent: 7200, total: 10000 },
    { id: 'b3', name: 'Team Operations', spent: 9500, total: 12000 },
    { id: 'b4', name: 'Training & Development', spent: 2800, total: 6000 },
    { id: 'b5', name: 'Travel & Events', spent: 6100, total: 8000 }
  ],
  revenue: [42, 55, 48, 68, 61, 79, 72, 88, 81, 96, 91, 108],
  revenuePrev: [35, 41, 44, 50, 47, 58, 62, 66, 70, 74, 78, 82]
});

let DB;
try {
  const raw = localStorage.getItem(STORE_KEY);
  DB = raw ? { ...defaults(), ...JSON.parse(raw) } : defaults();
} catch (e) { DB = defaults(); }
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(DB)); } catch (e) {} }

const state = { route: 'home', selectedMail: 'm1', chatThread: 'ch1', contactQuery: '', notifOpen: false };

/* ---------- Nav config ---------- */
const NAV = [
  { group: '', items: [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: () => DB.inbox.filter(m => m.unread).length }
  ]},
  { group: 'Internal Ops', items: [
    { id: 'dashboard', label: 'Dashboard', icon: 'grid' },
    { id: 'tasks', label: 'Tasks', icon: 'tasks', badge: () => DB.tasks.filter(t => !t.done).length, badgeMuted: true },
    { id: 'chat', label: 'Team Chat', icon: 'chat' },
    { id: 'training', label: 'Training', icon: 'training' }
  ]},
  { group: 'Field Ops', items: [
    { id: 'contacts', label: 'Contacts', icon: 'users' },
    { id: 'leads', label: 'Leads', icon: 'target' },
    { id: 'appointments', label: 'Appointments', icon: 'calendar' }
  ]},
  { group: 'Admin', items: [
    { id: 'reports', label: 'Reports', icon: 'report' },
    { id: 'budgets', label: 'Budgets', icon: 'wallet' },
    { id: 'settings', label: 'Settings', icon: 'settings' }
  ]}
];
const PAGES = {
  home: ['Home', 'Welcome back, Alex'], inbox: ['Inbox', 'Your messages and updates'],
  dashboard: ['Dashboard', 'Analytics & performance overview'], tasks: ['Tasks', 'Stay on top of your work'],
  chat: ['Team Chat', 'Collaborate with your team'], training: ['Training', 'Grow your skills'],
  contacts: ['Contacts', 'Manage your relationships'], leads: ['Leads', 'Track your sales pipeline'],
  appointments: ['Appointments', 'Your schedule at a glance'], reports: ['Reports', 'Insights & analytics'],
  budgets: ['Budgets', 'Track spending and forecasts'], settings: ['Settings', 'Configure your workspace']
};

/* ---------- Chart helpers ---------- */
function lineChart(series, labels, height = 220) {
  const W = 720, H = height, padL = 36, padR = 12, padT = 14, padB = 28;
  const all = series.flatMap(s => s.data);
  const max = Math.max(...all) * 1.1, min = 0;
  const x = i => padL + i * (W - padL - padR) / (labels.length - 1);
  const y = v => padT + (1 - (v - min) / (max - min)) * (H - padT - padB);
  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const gy = padT + i * (H - padT - padB) / 4;
    grid += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="rgba(198,255,0,.08)" stroke-width="1"/>`;
    const val = Math.round(max - i * max / 4);
    grid += `<text x="${padL - 8}" y="${gy + 3}" fill="#596151" font-size="9" text-anchor="end">${val}</text>`;
  }
  let paths = '';
  series.forEach(s => {
    const pts = s.data.map((v, i) => `${x(i)},${y(v)}`).join(' ');
    if (s.area) {
      const area = `${padL},${H - padB} ${pts} ${W - padR},${H - padB}`;
      paths += `<polygon points="${area}" fill="${s.color}" opacity="0.10"/>`;
    }
    paths += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    s.data.forEach((v, i) => { paths += `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${s.color}" stroke="#0a0c09" stroke-width="1.5"/>`; });
  });
  let xl = '';
  labels.forEach((l, i) => { if (i % 2 === 0 || i === labels.length - 1) xl += `<text x="${x(i)}" y="${H - 7}" fill="#596151" font-size="9" text-anchor="middle">${esc(l)}</text>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${grid}${paths}${xl}</svg>`;
}

/* ---------- Shared render pieces ---------- */
function statCard(ico, icoClass, label, value, trend, trendDir, foot) {
  return `<div class="card stat">
    <div class="stat-top">
      <span class="stat-ico ${icoClass}">${icon(ico, 19)}</span>
      ${trend ? `<span class="trend ${trendDir}">${icon(trendDir === 'up' ? 'up' : 'down', 12)} ${esc(trend)}</span>` : ''}
    </div>
    <div class="stat-value">${esc(value)}</div>
    <div class="stat-label">${esc(label)}</div>
    ${foot ? `<div class="stat-foot">${foot}</div>` : ''}
  </div>`;
}
function pageHead(title, sub, actions = '') {
  return `<div class="page-head">
    <div class="head-copy"><h2>${esc(title)}</h2><p>${esc(sub)}</p></div>
    ${actions ? `<div class="head-actions">${actions}</div>` : ''}
  </div>`;
}
function tagFor(status) {
  const map = { Customer: 'green', Lead: 'amber', Prospect: 'blue', VIP: 'amber', Hot: 'red', Warm: 'amber', New: 'blue', Active: 'green' };
  return `<span class="tag ${map[status] || 'gray'}">${esc(status)}</span>`;
}

/* ============================================================
   PAGE: Home
   ============================================================ */
function pageHome() {
  const openTasks = DB.tasks.filter(t => !t.done).length;
  const unread = DB.inbox.filter(m => m.unread).length;
  const pipeline = DB.leads.reduce((s, l) => s + l.value, 0);
  const recent = DB.contacts.slice(0, 5);
  return `
  <div class="welcome">
    <div class="wc-copy">
      <span class="tag" style="margin-bottom:10px">${icon('spark', 12)} Today</span>
      <h2>Good morning, Alex.</h2>
      <p>You have <b class="accent">${openTasks} tasks</b> pending and <b class="accent">${unread} unread messages</b>. Your pipeline is looking strong — keep the momentum going.</p>
      <div class="wc-actions">
        <button class="btn btn-accent btn-sm" data-action="goto" data-id="tasks">${icon('check', 15)} View tasks</button>
        <button class="btn btn-ghost btn-sm" data-action="goto" data-id="inbox">${icon('mail', 15)} Open inbox</button>
      </div>
    </div>
    <div class="welcome-art">
      <svg viewBox="0 0 160 120" fill="none">
        <defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e8ff6b"/><stop offset="1" stop-color="#8fc000"/></linearGradient></defs>
        <circle cx="80" cy="60" r="46" stroke="url(#wg)" stroke-width="1" opacity=".35"/>
        <circle cx="80" cy="60" r="34" stroke="url(#wg)" stroke-width="1" opacity=".55"/>
        <rect x="52" y="34" width="56" height="52" rx="10" fill="#12160f" stroke="url(#wg)" stroke-width="2"/>
        <rect x="62" y="46" width="20" height="3" rx="1.5" fill="url(#wg)"/>
        <rect x="62" y="55" width="36" height="3" rx="1.5" fill="#7aa800"/>
        <rect x="62" y="64" width="28" height="3" rx="1.5" fill="#7aa800"/>
        <circle cx="96" cy="78" r="9" fill="url(#wg)"/>
        <path d="M92 78l3 3 5-6" stroke="#0a0c08" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
  </div>

  <div class="grid grid-4 mt16">
    ${statCard('dollar', '', 'Pipeline value', money(pipeline), '+12.4%', 'up', 'Across all stages')}
    ${statCard('target', 'blue', 'Active deals', String(DB.leads.filter(l => l.stage !== 'Won').length), '+3', 'up', '2 closing this week')}
    ${statCard('check', 'green', 'Tasks completed', `${DB.tasks.filter(t => t.done).length}/${DB.tasks.length}`, '+8%', 'up', 'This week')}
    ${statCard('users', 'amber', 'Total contacts', String(DB.contacts.length), '+5', 'up', '3 added this month')}
  </div>

  <div class="grid grid-main mt16">
    <div class="card">
      <div class="card-head"><div><h3>Revenue overview</h3><p>Monthly performance, in thousands</p></div>
        <button class="btn btn-ghost btn-sm right" data-action="goto" data-id="reports">${icon('report', 14)} Full report</button></div>
      <div style="padding:14px 14px 6px">
        ${lineChart([
          { data: DB.revenue, color: '#c6ff00', area: true },
          { data: DB.revenuePrev, color: '#7fd1ff' }
        ], ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'])}
      </div>
      <div class="chart-legend">
        <span class="legend-item"><span class="legend-dot" style="background:#c6ff00"></span> This year</span>
        <span class="legend-item"><span class="legend-dot" style="background:#7fd1ff"></span> Last year</span>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><div><h3>Recent contacts</h3><p>Latest people in your network</p></div>
        <button class="btn btn-ghost btn-icon right" data-action="goto" data-id="contacts" title="View all">${icon('chevron', 16)}</button></div>
      <div class="list">
        ${recent.map(c => `<div class="list-item">
          ${avatar(c.name)}
          <div class="col" style="min-width:0"><span class="strong ellipsis">${esc(c.name)}</span><span class="muted" style="font-size:10.5px">${esc(c.company)}</span></div>
          <div class="right">${tagFor(c.status)}</div>
        </div>`).join('')}
      </div>
    </div>
  </div>

  <div class="grid grid-2 mt16">
    <div class="card">
      <div class="card-head"><div><h3>Today's priorities</h3><p>Tasks due soon</p></div>
        <button class="btn btn-accent btn-sm right" data-action="add-task">${icon('plus', 14)} Add task</button></div>
      <div>
        ${DB.tasks.filter(t => !t.done).slice(0, 4).map(t => `<div class="task-row">
          <input type="checkbox" class="checkbox" data-action="toggle-task" data-id="${t.id}" ${t.done ? 'checked' : ''} />
          <span class="task-title">${esc(t.title)}</span>
          <span class="task-meta"><span class="prio ${t.priority[0]}">${esc(t.priority)}</span><span class="muted" style="font-size:10.5px">${esc(t.due)}</span></span>
        </div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-head"><div><h3>Upcoming appointments</h3><p>Your next meetings</p></div>
        <button class="btn btn-ghost btn-sm right" data-action="goto" data-id="appointments">${icon('calendar', 14)} Calendar</button></div>
      <div class="list">
        ${DB.appointments.slice(0, 4).map(a => `<div class="list-item">
          <span class="stat-ico ${a.color || ''}" style="width:34px;height:34px">${icon(a.type === 'call' ? 'phone' : 'users', 16)}</span>
          <div class="col" style="min-width:0"><span class="strong ellipsis">${esc(a.title)}</span><span class="muted" style="font-size:10.5px">${esc(a.with)}</span></div>
          <div class="right col" style="align-items:flex-end"><span class="accent" style="font-size:11px;font-weight:650">${esc(a.time)}</span><span class="muted" style="font-size:10px">${esc(a.date)}</span></div>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

/* ============================================================
   PAGE: Inbox
   ============================================================ */
function pageInbox() {
  const mails = DB.inbox;
  const sel = mails.find(m => m.id === state.selectedMail) || mails[0];
  return `<div class="inbox-layout">
    <div class="card" style="overflow:hidden">
      <div class="card-head"><div><h3>Inbox</h3><p>${mails.filter(m => m.unread).length} unread messages</p></div>
        <button class="btn btn-ghost btn-icon right" data-action="compose" title="Compose">${icon('edit', 15)}</button></div>
      <div style="max-height:640px;overflow-y:auto">
        ${mails.map(m => `<div class="mail-item ${sel && sel.id === m.id ? 'active' : ''}" data-action="open-mail" data-id="${m.id}">
          ${avatar(m.from, true)}
          <div style="min-width:0;flex:1">
            <div class="from">${esc(m.from)} ${m.unread ? '<span class="unread-dot"></span>' : ''}<span class="time">${esc(m.time)}</span></div>
            <div class="subj ellipsis">${esc(m.subject)}</div>
            <div class="prev">${esc(m.preview)}</div>
          </div>
        </div>`).join('')}
      </div>
    </div>
    <div class="card" style="overflow:hidden">
      ${sel ? `<div class="mail-body">
        <div class="row">
          ${avatar(sel.from)}
          <div class="col"><span class="strong">${esc(sel.from)}</span><span class="muted" style="font-size:11px">to me</span></div>
          <div class="right row" style="gap:6px">
            <button class="btn btn-ghost btn-sm" data-action="compose">${icon('mail', 14)} Reply</button>
            <button class="btn btn-ghost btn-icon" data-action="delete-mail" data-id="${sel.id}" title="Delete">${icon('trash', 15)}</button>
          </div>
        </div>
        <h3>${esc(sel.subject)}</h3>
        <div class="meta">${esc(sel.time)} · Received</div>
        <div class="body">${esc(sel.body).replace(/\n/g, '<br>')}</div>
        <div style="margin-top:26px">
          <button class="btn btn-accent btn-sm" data-action="compose">${icon('send', 14)} Send reply</button>
        </div>
      </div>` : '<div class="card-pad muted">Select a message to read.</div>'}
    </div>
  </div>`;
}

/* ============================================================
   PAGE: Dashboard
   ============================================================ */
function pageDashboard() {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const stageCount = s => DB.leads.filter(l => l.stage === s).length;
  return `
  ${pageHead('Dashboard', 'A complete view of your workspace performance',
    `<button class="btn btn-ghost btn-sm" data-action="export">${icon('download', 14)} Export</button>
     <button class="btn btn-accent btn-sm" data-action="add-deal">${icon('plus', 14)} New deal</button>`)}
  <div class="grid grid-4">
    ${statCard('dollar', '', 'Total revenue', '$1.24M', '+18.2%', 'up', 'vs. $1.05M last year')}
    ${statCard('target', 'blue', 'Conversion rate', '32.8%', '+4.1%', 'up', 'Leads to customers')}
    ${statCard('clock', 'amber', 'Avg. deal cycle', '24 days', '-2.3%', 'up', 'Faster than last month')}
    ${statCard('users', 'green', 'New customers', '148', '+12', 'up', 'This quarter')}
  </div>
  <div class="grid grid-main mt16">
    <div class="card">
      <div class="card-head"><div><h3>Revenue trend</h3><p>Growth over the past 12 months</p></div>
        <span class="tag green right">+18.2% YoY</span></div>
      <div style="padding:14px 14px 6px">
        ${lineChart([
          { data: DB.revenue, color: '#c6ff00', area: true },
          { data: DB.revenuePrev, color: '#7fd1ff' }
        ], months, 240)}
      </div>
      <div class="chart-legend">
        <span class="legend-item"><span class="legend-dot" style="background:#c6ff00"></span> This year</span>
        <span class="legend-item"><span class="legend-dot" style="background:#7fd1ff"></span> Last year</span>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><div><h3>Pipeline health</h3><p>Deals by stage</p></div></div>
      <div class="card-pad" style="display:flex;flex-direction:column;gap:16px">
        ${['New','Qualified','Proposal','Won'].map((s, i) => {
          const cls = ['blue','amber','','green'][i];
          const pct = Math.round(stageCount(s) / DB.leads.length * 100);
          return `<div>
            <div class="row" style="margin-bottom:7px"><span class="tag ${cls}">${s}</span><span class="right muted" style="font-size:11px">${stageCount(s)} deals</span></div>
            <div class="progress ${i === 1 ? 'blue' : ''}"><span style="width:${pct}%"></span></div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>
  <div class="grid grid-2 mt16">
    <div class="card">
      <div class="card-head"><div><h3>Top performers</h3><p>By revenue closed this month</p></div></div>
      <div class="list">
        ${[['Alex Kimani','$128,400',100],['Grace Wambui','$86,200',72],['James Mwangi','$64,800',54],['Emily Chen','$42,100',35]].map((p, i) => `
          <div class="list-item">
            <span class="avatar" style="width:30px;height:30px;background:linear-gradient(135deg,#c6ff00,#7aa800);color:#0a0d06;font-size:10px">${i + 1}</span>
            <div class="col" style="min-width:0"><span class="strong">${p[0]}</span><div class="progress" style="width:120px;margin-top:5px"><span style="width:${p[2]}%"></span></div></div>
            <span class="right accent strong">${p[1]}</span>
          </div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-head"><div><h3>Activity</h3><p>What's happening now</p></div></div>
      <div class="list">
        ${DB.notifications.map(n => `<div class="list-item">
          <span class="stat-ico" style="width:32px;height:32px">${icon(n.icon, 15)}</span>
          <div class="col"><span class="strong" style="font-size:12px">${esc(n.text)}</span><span class="muted" style="font-size:10.5px">${esc(n.time)}</span></div>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

/* ============================================================
   PAGE: Tasks
   ============================================================ */
function pageTasks() {
  const pending = DB.tasks.filter(t => !t.done), done = DB.tasks.filter(t => t.done);
  const row = t => `<div class="task-row">
    <input type="checkbox" class="checkbox" data-action="toggle-task" data-id="${t.id}" ${t.done ? 'checked' : ''}/>
    <span class="task-title ${t.done ? 'done-text' : ''}">${esc(t.title)}</span>
    <span class="task-meta">
      <span class="muted" style="font-size:10.5px">${esc(t.assignee)}</span>
      <span class="prio ${t.priority[0]}">${esc(t.priority)}</span>
      <span class="muted" style="font-size:10.5px">${icon('clock', 12)} ${esc(t.due)}</span>
      <button class="mini-action" data-action="delete-task" data-id="${t.id}" title="Delete">${icon('trash', 13)}</button>
    </span>
  </div>`;
  return `
  ${pageHead('Tasks', `${pending.length} pending · ${done.length} completed`,
    `<button class="btn btn-ghost btn-sm" data-action="filter-tasks">${icon('filter', 14)} Filter</button>
     <button class="btn btn-accent btn-sm" data-action="add-task">${icon('plus', 14)} New task</button>`)}
  <div class="grid grid-4" style="margin-bottom:16px">
    ${statCard('tasks', '', 'All tasks', String(DB.tasks.length), '', '', 'Total in workspace')}
    ${statCard('clock', 'amber', 'Pending', String(pending.length), '', '', 'Need your attention')}
    ${statCard('check', 'green', 'Completed', String(done.length), '', '', 'Nicely done')}
    ${statCard('trend', 'blue', 'Completion rate', `${Math.round(done.length / DB.tasks.length * 100)}%`, '', '', 'Of all tasks')}
  </div>
  <div class="card">
    <div class="card-head"><div><h3>My tasks</h3><p>Organize and track your work</p></div></div>
    <div class="task-group-title">Pending (${pending.length})</div>
    <div>${pending.length ? pending.map(row).join('') : '<div class="card-pad muted">No pending tasks. Great work!</div>'}</div>
    <div class="task-group-title">Completed (${done.length})</div>
    <div>${done.length ? done.map(row).join('') : '<div class="card-pad muted">No completed tasks yet.</div>'}</div>
  </div>`;
}

/* ============================================================
   PAGE: Team Chat
   ============================================================ */
function pageChat() {
  const thread = DB.chatThreads.find(c => c.id === state.chatThread) || DB.chatThreads[0];
  return `<div class="chat-layout">
    <div class="card chat-list" style="overflow:hidden">
      <div class="card-head"><div><h3>Conversations</h3><p>${DB.chatThreads.length} channels & chats</p></div>
        <button class="btn btn-ghost btn-icon right" data-action="new-chat" title="New chat">${icon('plus', 15)}</button></div>
      <div style="max-height:540px;overflow-y:auto">
        ${DB.chatThreads.map(c => `<div class="list-item ${c.id === thread.id ? 'active' : ''}" data-action="open-chat" data-id="${c.id}">
          ${avatar(c.name)}
          <div class="col" style="min-width:0"><span class="strong ellipsis">${esc(c.name)}</span>
            <span class="muted ellipsis" style="font-size:10.5px">${esc(c.messages[c.messages.length - 1]?.text || '')}</span></div>
          <span class="right" style="width:7px;height:7px;border-radius:50%;background:${c.status === 'online' ? 'var(--good)' : 'var(--muted-2)'}"></span>
        </div>`).join('')}
      </div>
    </div>
    <div class="card chat-panel">
      <div class="chat-head">
        ${avatar(thread.name)}
        <div class="col"><span class="chat-name">${esc(thread.name)}</span><span class="chat-status">${esc(thread.status)}</span></div>
        <div class="right row" style="gap:6px">
          <button class="btn btn-ghost btn-icon" title="Call">${icon('phone', 15)}</button>
          <button class="btn btn-ghost btn-icon" title="More">${icon('more', 15)}</button>
        </div>
      </div>
      <div class="chat-feed" id="chatFeed">
        ${thread.messages.map(m => `<div class="bubble ${m.mine ? 'mine' : 'them'}">
          ${esc(m.text)}<span class="btime">${esc(m.time)}</span>
        </div>`).join('')}
      </div>
      <form class="chat-compose" data-action="send-message" data-id="${thread.id}">
        <input type="text" name="message" placeholder="Type a message..." autocomplete="off" />
        <button class="btn btn-accent btn-icon" type="submit" title="Send">${icon('send', 16)}</button>
      </form>
    </div>
  </div>`;
}

/* ============================================================
   PAGE: Training
   ============================================================ */
function pageTraining() {
  const avg = Math.round(DB.training.reduce((s, c) => s + c.progress, 0) / DB.training.length);
  return `
  ${pageHead('Training', 'Keep learning and sharpen your skills',
    `<button class="btn btn-ghost btn-sm" data-action="browse-courses">${icon('book', 14)} Browse catalog</button>`)}
  <div class="grid grid-4" style="margin-bottom:16px">
    ${statCard('book', '', 'Courses enrolled', String(DB.training.length), '', '', 'Across all topics')}
    ${statCard('award', 'green', 'Completed', String(DB.training.filter(c => c.progress === 100).length), '', '', 'Certificates earned')}
    ${statCard('clock', 'amber', 'Hours learned', '9.8', '+2.4', 'up', 'This month')}
    ${statCard('trend', 'blue', 'Avg. progress', `${avg}%`, '+6%', 'up', 'Keep it up')}
  </div>
  <div class="card">
    <div class="card-head"><div><h3>Your learning path</h3><p>Pick up where you left off</p></div></div>
    <div class="card-pad">
      <div class="grid grid-4">
        ${DB.training.map(c => `<div class="course">
          <div class="course-cover" style="background:linear-gradient(135deg, ${c.color}22, ${c.color}08);border-bottom:1px solid var(--line)">
            <span style="color:${c.color};opacity:.9">${icon(c.icon, 40)}</span>
          </div>
          <div class="course-body">
            <div class="row" style="justify-content:space-between">
              <span class="tag ${c.progress === 100 ? 'green' : 'gray'}">${c.progress === 100 ? 'Completed' : c.progress === 0 ? 'Not started' : 'In progress'}</span>
              <span class="muted" style="font-size:10px">${c.progress}%</span>
            </div>
            <h4 style="margin-top:11px">${esc(c.title)}</h4>
            <p>${esc(c.desc)}</p>
            <div class="progress" style="margin-top:12px"><span style="width:${c.progress}%;background:${c.color}"></span></div>
            <button class="btn ${c.progress === 100 ? 'btn-ghost' : 'btn-accent'} btn-sm" style="width:100%;margin-top:13px" data-action="continue-course" data-id="${c.id}">
              ${c.progress === 100 ? `${icon('check', 14)} Review` : `${icon('play', 14)} Continue`}
            </button>
          </div>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

/* ============================================================
   PAGE: Contacts
   ============================================================ */
function pageContacts() {
  const q = state.contactQuery.toLowerCase();
  const list = DB.contacts.filter(c => !q || [c.name, c.company, c.email, c.status].some(v => v.toLowerCase().includes(q)));
  return `
  ${pageHead('Contacts', `${DB.contacts.length} people in your network`,
    `<button class="btn btn-ghost btn-sm" data-action="export">${icon('download', 14)} Export</button>
     <button class="btn btn-accent btn-sm" data-action="add-contact">${icon('userplus', 14)} Add contact</button>`)}
  <div class="card">
    <div class="card-head">
      <div><h3>All contacts</h3><p>Manage and search your relationships</p></div>
      <label class="search right" style="width:240px;height:34px">
        ${icon('search', 15)}<input type="text" data-action="contact-search" value="${esc(state.contactQuery)}" placeholder="Search contacts..." style="width:100%" />
      </label>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Name</th><th>Company</th><th>Email</th><th>Phone</th><th>Status</th><th></th></tr></thead>
        <tbody>
          ${list.length ? list.map(c => `<tr>
            <td><div class="cell-person">${avatar(c.name)}<div class="col"><span class="nm">${esc(c.name)}</span><span class="sub">${esc(c.tag)}</span></div></div></td>
            <td>${esc(c.company)}</td>
            <td class="muted">${esc(c.email)}</td>
            <td class="muted">${esc(c.phone)}</td>
            <td>${tagFor(c.status)}</td>
            <td><div class="mini-actions">
              <button class="mini-action" data-action="mail-contact" data-id="${c.id}" title="Email">${icon('mail', 13)}</button>
              <button class="mini-action" data-action="delete-contact" data-id="${c.id}" title="Delete">${icon('trash', 13)}</button>
            </div></td>
          </tr>`).join('') : `<tr><td colspan="6" style="text-align:center;padding:36px" class="muted">No contacts match "${esc(state.contactQuery)}".</td></tr>`}
        </tbody>
      </table>
    </div>
  </div>`;
}

/* ============================================================
   PAGE: Leads
   ============================================================ */
const STAGES = ['New', 'Qualified', 'Proposal', 'Won'];
function pageLeads() {
  const total = DB.leads.reduce((s, l) => s + l.value, 0);
  const won = DB.leads.filter(l => l.stage === 'Won').reduce((s, l) => s + l.value, 0);
  return `
  ${pageHead('Leads', `${DB.leads.length} deals · ${money(total)} in pipeline`,
    `<button class="btn btn-ghost btn-sm" data-action="export">${icon('download', 14)} Export</button>
     <button class="btn btn-accent btn-sm" data-action="add-deal">${icon('plus', 14)} New deal</button>`)}
  <div class="grid grid-4" style="margin-bottom:16px">
    ${statCard('target', '', 'Total pipeline', money(total), '+12.4%', 'up', 'All open deals')}
    ${statCard('award', 'green', 'Won this period', money(won), '+8.1%', 'up', `${DB.leads.filter(l => l.stage === 'Won').length} deals`)}
    ${statCard('trend', 'blue', 'Avg. deal size', money(Math.round(total / DB.leads.length)), '+5.2%', 'up', 'Per opportunity')}
    ${statCard('clock', 'amber', 'Open deals', String(DB.leads.filter(l => l.stage !== 'Won').length), '', '', 'In progress')}
  </div>
  <div class="pipeline">
    ${STAGES.map(stage => {
      const deals = DB.leads.filter(l => l.stage === stage);
      const sum = deals.reduce((s, l) => s + l.value, 0);
      return `<div class="pipe-col" data-stage="${stage}">
        <div class="pipe-head"><h4>${stage}</h4><span class="count">${deals.length} · ${money(sum)}</span></div>
        <div class="pipe-body">
          ${deals.map(l => `<div class="deal" draggable="true" data-deal="${l.id}">
            <div class="row"><span class="tag ${stage === 'Won' ? 'green' : stage === 'Proposal' ? 'amber' : stage === 'Qualified' ? 'blue' : 'gray'}">${stage}</span><span class="right muted" style="font-size:10px">${esc(l.owner)}</span></div>
            <div class="co">${esc(l.company)}</div>
            <div class="pers">${esc(l.name)}</div>
            <div class="amt">${money(l.value)}</div>
            <div class="deal-foot"><span class="muted" style="font-size:10px">${icon('clock', 11)} Updated today</span>
              <button class="mini-action" data-action="delete-deal" data-id="${l.id}">${icon('trash', 12)}</button></div>
          </div>`).join('')}
          ${!deals.length ? '<div class="card-pad muted" style="text-align:center;font-size:11px">Drop deals here</div>' : ''}
        </div>
      </div>`;
    }).join('')}
  </div>
  <p class="muted" style="font-size:11px;margin-top:12px">${icon('spark', 12)} Tip: drag deals between columns to update their stage.</p>`;
}

/* ============================================================
   PAGE: Appointments
   ============================================================ */
function pageAppointments() {
  const days = ['Mon 30','Tue 1','Wed 2','Thu 3','Fri 4','Sat 5','Sun 6'];
  const dates = ['2026-11-30','2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06'];
  const eventsFor = d => DB.appointments.filter(a => a.date === d);
  return `
  ${pageHead('Appointments', 'Manage your meetings and calls',
    `<button class="btn btn-accent btn-sm" data-action="add-appointment">${icon('plus', 14)} Schedule</button>`)}
  <div class="grid grid-side">
    <div class="card">
      <div class="card-head"><div><h3>Upcoming</h3><p>${DB.appointments.length} scheduled</p></div></div>
      <div class="list">
        ${DB.appointments.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(a => `<div class="list-item">
          <span class="stat-ico ${a.color || ''}" style="width:34px;height:34px">${icon(a.type === 'call' ? 'phone' : 'users', 16)}</span>
          <div class="col" style="min-width:0"><span class="strong ellipsis" style="font-size:12px">${esc(a.title)}</span>
            <span class="muted" style="font-size:10.5px">${esc(a.with)} · ${esc(a.date)}</span></div>
          <div class="right col" style="align-items:flex-end"><span class="accent" style="font-size:11px;font-weight:650">${esc(a.time)}</span>
            <button class="mini-action" style="margin-top:3px" data-action="delete-appointment" data-id="${a.id}">${icon('trash', 12)}</button></div>
        </div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-head"><div><h3>Week of Nov 30, 2026</h3><p>Your calendar</p></div>
        <span class="tag right">${DB.appointments.length} events</span></div>
      <div class="card-pad">
        <div class="cal-grid">
          ${days.map((d, i) => `<div class="cal-day ${i === 0 ? 'today' : ''}">
            <div class="dnum">${d}</div>
            ${eventsFor(dates[i]).map(e => `<div class="cal-event ${e.color}">${esc(e.time)}<br>${esc(e.title)}</div>`).join('')}
          </div>`).join('')}
        </div>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   PAGE: Reports
   ============================================================ */
function pageReports() {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const bars = [['Enterprise', 92], ['Mid-market', 74], ['Small business', 58], ['Startup', 41], ['Non-profit', 28]];
  return `
  ${pageHead('Reports', 'Insights to help you make better decisions',
    `<button class="btn btn-ghost btn-sm" data-action="export">${icon('download', 14)} Export report</button>`)}
  <div class="grid grid-4">
    ${statCard('dollar', '', 'Revenue', '$1.24M', '+18.2%', 'up', 'Year to date')}
    ${statCard('target', 'blue', 'Win rate', '32.8%', '+4.1%', 'up', 'Leads to won')}
    ${statCard('users', 'green', 'New leads', '486', '+36', 'up', 'This quarter')}
    ${statCard('clock', 'amber', 'Avg. response', '1.8h', '-0.4h', 'up', 'Faster replies')}
  </div>
  <div class="grid grid-main mt16">
    <div class="card">
      <div class="card-head"><div><h3>Sales performance</h3><p>Closed revenue by month</p></div>
        <span class="tag right">2026</span></div>
      <div style="padding:14px 14px 6px">
        ${lineChart([{ data: DB.revenue, color: '#c6ff00', area: true }], months, 240)}
      </div>
    </div>
    <div class="card">
      <div class="card-head"><div><h3>Deals by segment</h3><p>Share of total revenue</p></div></div>
      <div class="card-pad">
        ${bars.map(b => `<div class="bar-row" style="grid-template-columns:100px 1fr 40px;padding:9px 0">
          <span class="label">${b[0]}</span><div class="track"><div class="fill" style="width:${b[1]}%"></div></div><span class="val">${b[1]}%</span>
        </div>`).join('')}
      </div>
    </div>
  </div>
  <div class="card mt16">
    <div class="card-head"><div><h3>Detailed breakdown</h3><p>Performance by team member</p></div></div>
    <div class="table-wrap"><table>
      <thead><tr><th>Team member</th><th>Leads</th><th>Deals won</th><th>Revenue</th><th>Win rate</th><th>Trend</th></tr></thead>
      <tbody>
        ${[['Alex Kimani', 82, 27, '$128,400', '32.9%'],['Grace Wambui', 64, 19, '$86,200', '29.7%'],['James Mwangi', 51, 14, '$64,800', '27.5%'],['Emily Chen', 43, 11, '$42,100', '25.6%']].map(r => `<tr>
          <td><div class="cell-person">${avatar(r[0], true)}<span class="nm">${r[0]}</span></div></td>
          <td>${r[1]}</td><td>${r[2]}</td><td class="accent strong">${r[3]}</td><td>${r[4]}</td>
          <td><span class="trend up">${icon('up', 12)} +${Math.floor(Math.random()*8+2)}%</span></td>
        </tr>`).join('')}
      </tbody>
    </table></div>
  </div>`;
}

/* ============================================================
   PAGE: Budgets
   ============================================================ */
function pageBudgets() {
  const spent = DB.budgets.reduce((s,b)=>s+b.spent,0), total = DB.budgets.reduce((s,b)=>s+b.total,0);
  const pct = Math.round(spent/total*100);
  return `
  ${pageHead('Budgets', 'Monitor spending across departments',
    `<button class="btn btn-accent btn-sm" data-action="add-budget">${icon('plus', 14)} New budget</button>`)}
  <div class="grid grid-3">
    ${statCard('wallet', '', 'Total budget', money(total), '', '', `${DB.budgets.length} departments`)}
    ${statCard('dollar', 'blue', 'Total spent', money(spent), `${pct}%`, 'up', 'Of allocated budget')}
    ${statCard('trend', 'green', 'Remaining', money(total - spent), '', '', 'Available to spend')}
  </div>
  <div class="grid grid-main mt16">
    <div class="card">
      <div class="card-head"><div><h3>Department budgets</h3><p>Spending vs. allocation</p></div></div>
      <div>
        ${DB.budgets.map(b => {
          const p = Math.min(Math.round(b.spent/b.total*100), 100);
          const cls = p > 85 ? 'amber' : p > 60 ? '' : 'green';
          return `<div class="budget-item">
            <div class="budget-top"><span class="nm">${esc(b.name)}</span><span class="amt">${money(b.spent)} <span class="muted">/ ${money(b.total)}</span></span></div>
            <div class="progress ${cls === 'green' ? '' : cls === 'amber' ? 'blue' : ''}"><span style="width:${p}%"></span></div>
            <div class="budget-sub"><span>${p}% used</span><span>${money(b.total - b.spent)} remaining</span></div>
          </div>`;
        }).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-head"><div><h3>Spending overview</h3><p>Q4 2026 allocation</p></div></div>
      <div class="card-pad" style="text-align:center">
        <div style="position:relative;width:180px;height:180px;margin:0 auto">
          <svg viewBox="0 0 42 42" width="180" height="180">
            <circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--panel-3)" stroke-width="4"/>
            <circle cx="21" cy="21" r="15.9155" fill="none" stroke="url(#dg)" stroke-width="4" stroke-dasharray="${pct} ${100-pct}" stroke-dashoffset="25" stroke-linecap="round"/>
            <defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e8ff6b"/><stop offset="1" stop-color="#8fc000"/></linearGradient></defs>
          </svg>
          <div style="position:absolute;inset:0;display:grid;place-content:center"><span style="font-size:28px;font-weight:800">${pct}%</span><span class="muted" style="font-size:11px">of budget used</span></div>
        </div>
        <div style="margin-top:22px;display:flex;flex-direction:column;gap:10px;text-align:left">
          <div class="row"><span class="legend-dot" style="background:var(--accent)"></span><span class="muted">Spent</span><span class="right strong">${money(spent)}</span></div>
          <div class="row"><span class="legend-dot" style="background:var(--panel-3)"></span><span class="muted">Remaining</span><span class="right strong">${money(total-spent)}</span></div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   PAGE: Settings
   ============================================================ */
function pageSettings() {
  return `
  ${pageHead('Settings', 'Configure your workspace and preferences')}
  <div class="grid grid-2">
    <div class="card">
      <div class="card-head"><div><h3>Profile</h3><p>Your personal information</p></div></div>
      <form class="card-pad" data-action="settings-form">
        <div class="row" style="margin-bottom:20px">
          <span class="avatar avatar-accent" style="width:56px;height:56px;font-size:18px">AK</span>
          <div class="col"><span class="strong">Profile photo</span><span class="muted" style="font-size:11px">PNG or JPG, max 2MB</span>
            <button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px;width:max-content" data-action="change-photo">Change photo</button></div>
        </div>
        <div class="grid grid-2" style="gap:0 12px">
          <div class="field"><label>First name</label><input name="first" value="Alex" /></div>
          <div class="field"><label>Last name</label><input name="last" value="Kimani" /></div>
        </div>
        <div class="field"><label>Email address</label><input name="email" value="alex@weavrcrm.com" /></div>
        <div class="field"><label>Role</label><select name="role"><option selected>Sales Manager</option><option>Sales Representative</option><option>Administrator</option></select></div>
        <button type="submit" class="btn btn-accent btn-sm">${icon('check', 14)} Save changes</button>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><div><h3>Workspace</h3><p>General preferences</p></div></div>
      <form class="card-pad" data-action="settings-form">
        <div class="field"><label>Workspace name</label><input name="workspace" value="WeavrCRM" /></div>
        <div class="field"><label>Currency</label><select name="currency"><option selected>USD ($)</option><option>EUR (€)</option><option>GBP (£)</option><option>KES (KSh)</option></select></div>
        <div class="field"><label>Time zone</label><select name="tz"><option selected>(GMT+3) East Africa</option><option>(GMT-5) Eastern Time</option><option>(GMT+0) UTC</option></select></div>
        <div class="field"><label>Appearance</label>
          <label class="row" style="justify-content:space-between;padding:10px 12px;border:1px solid var(--line);border-radius:9px;background:var(--panel-2);cursor:pointer">
            <span class="col"><span class="strong" style="font-size:12px">Dark mode</span><span class="muted" style="font-size:10.5px">Use the dark color scheme</span></span>
            <input type="checkbox" id="darkModeToggle" class="checkbox" checked data-action="toggle-theme" />
          </label>
        </div>
        <button type="submit" class="btn btn-accent btn-sm">${icon('check', 14)} Save settings</button>
      </form>
    </div>
  </div>
  <div class="card mt16">
    <div class="card-head"><div><h3>Notifications</h3><p>Choose what you want to hear about</p></div></div>
    <div class="card-pad" style="display:flex;flex-direction:column;gap:4px">
      ${[['Email notifications','Get updates via email',true],['Deal updates','When a deal changes stage',true],['Task reminders','Before tasks are due',true],['Weekly digest','Summary every Monday',false]].map(n => `
        <label class="list-item" style="border:0;border-radius:9px;cursor:pointer;padding:12px">
          <span class="col"><span class="strong" style="font-size:12.5px">${n[0]}</span><span class="muted" style="font-size:10.5px">${n[1]}</span></span>
          <input type="checkbox" class="checkbox right" ${n[2] ? 'checked' : ''} />
        </label>`).join('')}
    </div>
  </div>`;
}

/* ---------- Router ---------- */
const RENDERERS = {
  home: pageHome, inbox: pageInbox, dashboard: pageDashboard, tasks: pageTasks,
  chat: pageChat, training: pageTraining, contacts: pageContacts, leads: pageLeads,
  appointments: pageAppointments, reports: pageReports, budgets: pageBudgets, settings: pageSettings
};

function renderNav() {
  $('#nav').innerHTML = NAV.map(g => `
    <div class="nav-group">
      ${g.group ? `<div class="nav-label">${esc(g.group)}</div>` : ''}
      ${g.items.map(it => {
        const badge = it.badge ? it.badge() : 0;
        return `<button class="nav-item ${state.route === it.id ? 'active' : ''}" data-action="goto" data-id="${it.id}">
          ${icon(it.icon, 18)}<span>${esc(it.label)}</span>
          ${badge ? `<span class="nav-badge ${it.badgeMuted ? 'muted' : ''}">${badge}</span>` : ''}
        </button>`;
      }).join('')}
    </div>`).join('');
}
function render() {
  const [title, sub] = PAGES[state.route] || ['Home', ''];
  $('#pageTitle').textContent = title;
  $('#pageSubtitle').textContent = sub;
  document.title = `${title} — WeavrCRM`;
  renderNav();
  const view = $('#view');
  view.innerHTML = (RENDERERS[state.route] || pageHome)();
  view.scrollTop = 0;
  if (state.route === 'chat') { const f = $('#chatFeed'); if (f) f.scrollTop = f.scrollHeight; }
}
function go(route) {
  if (!RENDERERS[route]) return;
  state.route = route;
  if (location.hash !== '#/' + route) location.hash = '#/' + route;
  render();
  closeSidebar();
}

/* ---------- Modals ---------- */
function openModal(html) {
  $('#modalRoot').innerHTML = `<div class="modal-backdrop" data-action="close-modal"></div>${html}`;
  $('#modalRoot').classList.add('open');
  const first = $('#modalRoot input, #modalRoot textarea, #modalRoot select');
  if (first) setTimeout(() => first.focus(), 30);
}
function closeModal() { $('#modalRoot').classList.remove('open'); $('#modalRoot').innerHTML = ''; }
function modalShell(title, body, foot) {
  return `<div class="modal" role="dialog" aria-modal="true">
    <div class="modal-head"><h3>${esc(title)}</h3><button class="btn btn-ghost btn-icon" data-action="close-modal">${icon('close', 16)}</button></div>
    <form data-action="modal-submit">${body}<div class="modal-foot">
      <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
      ${foot || '<button type="submit" class="btn btn-accent">Save</button>'}
    </div></form>
  </div>`;
}

function modalQuickAdd() {
  const opts = [
    ['add-contact', 'userplus', 'New contact', 'Add someone to your network'],
    ['add-deal', 'target', 'New deal', 'Create a sales opportunity'],
    ['add-task', 'tasks', 'New task', 'Track something to do'],
    ['add-appointment', 'calendar', 'New appointment', 'Schedule a meeting or call']
  ];
  openModal(`<div class="modal" role="dialog">
    <div class="modal-head"><h3>Create new</h3><button class="btn btn-ghost btn-icon" data-action="close-modal">${icon('close', 16)}</button></div>
    <div class="modal-body" style="display:flex;flex-direction:column;gap:8px">
      ${opts.map(o => `<button class="list-item" style="background:var(--panel-2);border:1px solid var(--line);border-radius:10px;text-align:left;cursor:pointer" data-action="${o[0]}">
        <span class="stat-ico">${icon(o[1], 18)}</span>
        <span class="col"><span class="strong">${o[2]}</span><span class="muted" style="font-size:11px">${o[3]}</span></span>
        <span class="right">${icon('chevron', 16)}</span>
      </button>`).join('')}
    </div>
  </div>`);
}
function modalAddContact() {
  openModal(modalShell('Add contact', `
    <div class="modal-body">
      <div class="field"><label>Full name</label><input name="name" required placeholder="e.g. Jane Doe" /></div>
      <div class="field"><label>Company</label><input name="company" required placeholder="e.g. Acme Inc." /></div>
      <div class="field"><label>Email address</label><input name="email" type="email" placeholder="jane@acme.com" /></div>
      <div class="field"><label>Phone</label><input name="phone" placeholder="+1 555 000 0000" /></div>
      <div class="field"><label>Status</label><select name="status"><option>Lead</option><option>Prospect</option><option>Customer</option></select></div>
    </div>`, '<button type="submit" class="btn btn-accent">Add contact</button>'));
  $('#modalRoot form').dataset.kind = 'contact';
}
function modalAddTask() {
  openModal(modalShell('New task', `
    <div class="modal-body">
      <div class="field"><label>Task title</label><input name="title" required placeholder="What needs to be done?" /></div>
      <div class="grid grid-2" style="gap:0 12px">
        <div class="field"><label>Priority</label><select name="priority"><option>high</option><option>medium</option><option>low</option></select></div>
        <div class="field"><label>Due</label><select name="due"><option>Today</option><option>Tomorrow</option><option>This week</option></select></div>
      </div>
      <div class="field"><label>Assignee</label><select name="assignee"><option>Alex Kimani</option><option>Grace Wambui</option><option>James Mwangi</option></select></div>
    </div>`, '<button type="submit" class="btn btn-accent">Create task</button>'));
  $('#modalRoot form').dataset.kind = 'task';
}
function modalAddDeal() {
  openModal(modalShell('New deal', `
    <div class="modal-body">
      <div class="field"><label>Contact name</label><input name="name" required placeholder="e.g. Jane Doe" /></div>
      <div class="field"><label>Company</label><input name="company" required placeholder="e.g. Acme Inc." /></div>
      <div class="field"><label>Deal value ($)</label><input name="value" type="number" required placeholder="10000" /></div>
      <div class="field"><label>Stage</label><select name="stage">${STAGES.map(s => `<option>${s}</option>`).join('')}</select></div>
    </div>`, '<button type="submit" class="btn btn-accent">Create deal</button>'));
  $('#modalRoot form').dataset.kind = 'deal';
}
function modalAddAppointment() {
  openModal(modalShell('Schedule appointment', `
    <div class="modal-body">
      <div class="field"><label>Title</label><input name="title" required placeholder="e.g. Discovery call" /></div>
      <div class="field"><label>With</label><input name="with" required placeholder="e.g. Sarah Mitchell" /></div>
      <div class="grid grid-2" style="gap:0 12px">
        <div class="field"><label>Date</label><input name="date" type="date" value="2026-12-01" /></div>
        <div class="field"><label>Time</label><input name="time" value="10:00 AM" /></div>
      </div>
      <div class="field"><label>Type</label><select name="type"><option value="call">Call</option><option value="meeting">Meeting</option></select></div>
    </div>`, '<button type="submit" class="btn btn-accent">Schedule</button>'));
  $('#modalRoot form').dataset.kind = 'appointment';
}
function modalCompose() {
  openModal(modalShell('New message', `
    <div class="modal-body">
      <div class="field"><label>To</label><input name="to" required placeholder="recipient@example.com" /></div>
      <div class="field"><label>Subject</label><input name="subject" required placeholder="Subject" /></div>
      <div class="field"><label>Message</label><textarea name="body" rows="5" required placeholder="Write your message..."></textarea></div>
    </div>`, '<button type="submit" class="btn btn-accent">${icon("send",14)} Send message</button>'));
  $('#modalRoot form').dataset.kind = 'compose';
}
function modalSearch(q) {
  const ql = q.toLowerCase();
  const results = [
    ...DB.contacts.filter(c => [c.name, c.company, c.email].some(v => v.toLowerCase().includes(ql))).map(c => ({ type: 'Contact', label: c.name, sub: c.company, route: 'contacts' })),
    ...DB.leads.filter(l => [l.name, l.company].some(v => v.toLowerCase().includes(ql))).map(l => ({ type: 'Deal', label: l.company, sub: money(l.value), route: 'leads' })),
    ...DB.tasks.filter(t => t.title.toLowerCase().includes(ql)).map(t => ({ type: 'Task', label: t.title, sub: t.due, route: 'tasks' }))
  ];
  openModal(`<div class="modal" role="dialog">
    <div class="modal-head"><h3>Search results for "${esc(q)}"</h3><button class="btn btn-ghost btn-icon" data-action="close-modal">${icon('close', 16)}</button></div>
    <div class="modal-body" style="max-height:420px;overflow-y:auto">
      ${results.length ? results.map(r => `<div class="list-item" style="border:0;border-radius:9px;cursor:pointer" data-action="goto" data-id="${r.route}">
        <span class="stat-ico" style="width:32px;height:32px">${icon(r.type === 'Contact' ? 'users' : r.type === 'Deal' ? 'target' : 'tasks', 15)}</span>
        <span class="col"><span class="strong">${esc(r.label)}</span><span class="muted" style="font-size:10.5px">${r.type} · ${esc(r.sub)}</span></span>
      </div>`).join('') : '<div class="card-pad muted">No results found.</div>'}
    </div>
  </div>`);
}

/* ---------- Event handling ---------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-action]');
  if (!t) {
    if (state.notifOpen && !e.target.closest('.notif-panel') && !e.target.closest('#notifBtn')) toggleNotifs(false);
    return;
  }
  const a = t.dataset.action, id = t.dataset.id;
  switch (a) {
    case 'goto': closeModal(); go(id); break;
    case 'close-modal': closeModal(); break;
    case 'quick-add': modalQuickAdd(); break;
    case 'add-contact': modalAddContact(); break;
    case 'add-task': modalAddTask(); break;
    case 'add-deal': modalAddDeal(); break;
    case 'add-appointment': modalAddAppointment(); break;
    case 'compose': modalCompose(); break;
    case 'browse-courses': toast('Course catalog coming soon!'); break;
    case 'continue-course': toast('Opening lesson...'); break;
    case 'export': toast('Report exported successfully', 'good'); break;
    case 'change-photo': toast('Photo upload coming soon!'); break;
    case 'filter-tasks': toast('Showing all tasks'); break;
    case 'theme-toggle': case 'toggle-theme': toggleTheme(); break;

    case 'open-mail': state.selectedMail = id; DB.inbox.find(m => m.id === id).unread = false; save(); render(); renderNav(); break;
    case 'delete-mail': DB.inbox = DB.inbox.filter(m => m.id !== id); state.selectedMail = DB.inbox[0]?.id; save(); render(); renderNav(); toast('Message deleted'); break;
    case 'delete-contact': DB.contacts = DB.contacts.filter(c => c.id !== id); save(); render(); renderNav(); toast('Contact removed'); break;
    case 'mail-contact': modalCompose(); break;
    case 'delete-deal': DB.leads = DB.leads.filter(l => l.id !== id); save(); render(); toast('Deal removed'); break;
    case 'delete-appointment': DB.appointments = DB.appointments.filter(x => x.id !== id); save(); render(); toast('Appointment removed'); break;
    case 'open-chat': state.chatThread = id; render(); break;
    case 'new-chat': toast('New conversation started'); break;
    case 'toggle-task': {
      const task = DB.tasks.find(x => x.id === id); if (task) { task.done = !task.done; save(); render(); renderNav(); }
      break;
    }
    case 'delete-task': DB.tasks = DB.tasks.filter(x => x.id !== id); save(); render(); renderNav(); toast('Task deleted'); break;

    case 'menu-btn': case 'open-sidebar': openSidebar(); break;
    case 'close-sidebar': closeSidebar(); break;
    case 'notif-btn': toggleNotifs(); break;
    case 'mark-read': DB.notifications = []; save(); toggleNotifs(false); renderNav(); toast('All caught up!', 'good'); break;
    case 'user-chip': toast('Signed in as Alex Kimani'); break;
  }
});

document.addEventListener('input', (e) => {
  const a = e.target.dataset.action;
  if (a === 'contact-search') { state.contactQuery = e.target.value; render(); const inp = $('[data-action="contact-search"]'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('form');
  if (!form || !form.dataset.action) return;
  e.preventDefault();
  const kind = form.dataset.kind || form.dataset.action;
  const data = Object.fromEntries(new FormData(form));
  if (kind === 'modal-submit') {
    const k = form.dataset.kind;
    if (k === 'contact') {
      DB.contacts.unshift({ id: uid(), name: data.name, company: data.company, email: data.email || '—', phone: data.phone || '—', status: data.status, tag: 'New' });
      toast('Contact added successfully', 'good'); state.route = 'contacts';
    } else if (k === 'task') {
      DB.tasks.unshift({ id: uid(), title: data.title, priority: data.priority, due: data.due, done: false, assignee: data.assignee });
      toast('Task created', 'good'); state.route = 'tasks';
    } else if (k === 'deal') {
      DB.leads.unshift({ id: uid(), name: data.name, company: data.company, value: Number(data.value), stage: data.stage, owner: 'AK' });
      toast('Deal created', 'good'); state.route = 'leads';
    } else if (k === 'appointment') {
      DB.appointments.push({ id: uid(), title: data.title, with: data.with, date: data.date, time: data.time, type: data.type, color: data.type === 'call' ? '' : 'blue' });
      toast('Appointment scheduled', 'good'); state.route = 'appointments';
    } else if (k === 'compose') {
      toast('Message sent successfully', 'good');
    }
    save(); closeModal(); go(state.route); return;
  }
  if (form.dataset.action === 'send-message') {
    const thread = DB.chatThreads.find(c => c.id === form.dataset.id);
    const val = data.message?.trim();
    if (!thread || !val) return;
    thread.messages.push({ author: 'Me', text: val, time: 'Just now', mine: true });
    save(); render(); toast('Message sent', 'good'); return;
  }
  if (form.dataset.action === 'settings-form') { toast('Settings saved successfully', 'good'); return; }
});

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#globalSearch').focus(); }
  if (e.key === 'Escape') { closeModal(); toggleNotifs(false); closeSidebar(); }
});
document.addEventListener('hashchange', () => {
  const r = location.hash.replace('#/', '');
  if (RENDERERS[r] && r !== state.route) { state.route = r; render(); }
});

/* ---------- Sidebar / notifications / theme ---------- */
function openSidebar() { $('#sidebar').classList.add('open'); $('#overlay').classList.add('show'); }
function closeSidebar() { $('#sidebar').classList.remove('open'); $('#overlay').classList.remove('show'); }
function toggleTheme() {
  document.body.classList.toggle('light');
  const dark = !document.body.classList.contains('light');
  try { localStorage.setItem('weavrcrm_theme', dark ? 'dark' : 'light'); } catch (e) {}
  const toggle = $('#darkModeToggle'); if (toggle) toggle.checked = dark;
  toast(dark ? 'Dark mode enabled' : 'Light mode enabled');
}
function toggleNotifs(force) {
  const want = force === undefined ? !state.notifOpen : force;
  state.notifOpen = want;
  $('.notif-panel')?.remove();
  if (!want) return;
  const panel = document.createElement('div');
  panel.className = 'notif-panel';
  panel.innerHTML = `<div class="np-head"><strong>Notifications</strong>
      <button class="btn btn-ghost btn-sm right" data-action="mark-read">Mark all read</button></div>
    ${DB.notifications.length ? DB.notifications.map(n => `<div class="np-item">
      <span class="stat-ico" style="width:30px;height:30px">${icon(n.icon, 14)}</span>
      <div><div>${esc(n.text)}</div><div class="np-time">${esc(n.time)}</div></div>
    </div>`).join('') : '<div class="card-pad muted">You are all caught up!</div>'}`;
  $('.topbar').appendChild(panel);
}

/* ---------- Drag & drop for pipeline ---------- */
let draggedDeal = null;
document.addEventListener('dragstart', e => {
  const deal = e.target.closest('[data-deal]');
  if (deal) { draggedDeal = deal.dataset.deal; deal.style.opacity = '.4'; }
});
document.addEventListener('dragend', e => {
  const deal = e.target.closest('[data-deal]'); if (deal) deal.style.opacity = '';
  $$('.pipe-col').forEach(c => c.classList.remove('drag-over'));
});
document.addEventListener('dragover', e => {
  const col = e.target.closest('.pipe-col');
  if (col && draggedDeal) { e.preventDefault(); col.classList.add('drag-over'); }
});
document.addEventListener('dragleave', e => {
  const col = e.target.closest('.pipe-col');
  if (col && !col.contains(e.relatedTarget)) col.classList.remove('drag-over');
});
document.addEventListener('drop', e => {
  const col = e.target.closest('.pipe-col');
  if (col && draggedDeal) {
    e.preventDefault();
    const deal = DB.leads.find(l => l.id === draggedDeal);
    if (deal && deal.stage !== col.dataset.stage) { deal.stage = col.dataset.stage; save(); toast(`Moved to ${deal.stage}`, 'good'); }
    draggedDeal = null; render();
  }
});

/* ---------- Init ---------- */
function init() {
  try { if (localStorage.getItem('weavrcrm_theme') === 'light') document.body.classList.add('light'); } catch (e) {}
  $('#menuBtn').dataset.action = 'open-sidebar';
  $('#sidebarClose').dataset.action = 'close-sidebar';
  $('#overlay').dataset.action = 'close-sidebar';
  $('#notifBtn').dataset.action = 'notif-btn';
  $('#userChip').dataset.action = 'user-chip';
  $('#themeToggle').dataset.action = 'theme-toggle';
  $('#quickAdd').dataset.action = 'quick-add';
  $('#globalSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const q = e.target.value.trim(); if (q.length >= 2) { modalSearch(q); e.target.value = ''; } }
  });
  const r = location.hash.replace('#/', '');
  state.route = RENDERERS[r] ? r : 'home';
  render();
}
init();
