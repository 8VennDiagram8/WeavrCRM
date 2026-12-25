import { isoDate } from '../lib/utils'
import type { DBShape } from '../types'

const dateOffset = (days: number) => {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + days)
  return isoDate(d)
}

/**
 * Sample workspace used only by "Use Demo Workspace".
 * It is stored under its own localStorage key and never syncs with Supabase.
 */
export function demoDB(): DBShape {
  return {
    contacts: [
      {
        id: 'demo-contact-1', name: 'Amara Okafor', company: 'Lumen Studio',
        email: 'amara@lumenstudio.example', phone: '+1 (415) 555-0142',
        status: 'Customer', tag: 'VIP', address: 'San Francisco, CA',
        tags: ['VIP', 'Retainer'], notes: 'Annual detailing contract. Prefers morning calls.',
        assets: ['Brand kit', 'Vehicle inventory'],
        billingHistory: [
          { id: 'demo-bill-1', date: dateOffset(-24), amount: 4200, description: 'Quarterly retainer' },
          { id: 'demo-bill-2', date: dateOffset(-96), amount: 4200, description: 'Quarterly retainer' },
        ],
      },
      {
        id: 'demo-contact-2', name: 'Daniel Mercer', company: 'Mercer Motors',
        email: 'daniel@mercermotors.example', phone: '+1 (212) 555-0178',
        status: 'Lead', tag: 'Fleet', address: 'New York, NY',
        tags: ['Fleet', 'High value'], notes: 'Interested in a 12-vehicle monthly package.',
        assets: [], billingHistory: [],
      },
      {
        id: 'demo-contact-3', name: 'Priya Nair', company: 'Northline Logistics',
        email: 'priya@northline.example', phone: '+1 (312) 555-0119',
        status: 'Prospect', tag: 'Referral', address: 'Chicago, IL',
        tags: ['Referral'], notes: 'Referred by Amara. Discovery call scheduled.',
        assets: [], billingHistory: [],
      },
      {
        id: 'demo-contact-4', name: 'Lucas Bennett', company: 'Bennett Auto Group',
        email: 'lucas@bennettauto.example', phone: '+1 (305) 555-0163',
        status: 'Customer', tag: 'Dealer', address: 'Miami, FL',
        tags: ['Dealer', 'Recurring'], notes: 'Three locations, weekly service.',
        assets: ['Service agreement'], billingHistory: [
          { id: 'demo-bill-3', date: dateOffset(-12), amount: 1850, description: 'Weekly service' },
        ],
      },
      {
        id: 'demo-contact-5', name: 'Sofia Reyes', company: 'Crestline Events',
        email: 'sofia@crestline.example', phone: '+1 (512) 555-0108',
        status: 'Lead', tag: 'Events', address: 'Austin, TX',
        tags: ['Events'], notes: 'Needs showroom prep for a product launch.',
        assets: [], billingHistory: [],
      },
      {
        id: 'demo-contact-6', name: 'Noah Kim', company: 'Vertex Property',
        email: 'noah@vertexproperty.example', phone: '+1 (206) 555-0155',
        status: 'Prospect', tag: 'Cold outreach', address: 'Seattle, WA',
        tags: ['Cold outreach'], notes: 'Follow up next month about executive fleet.',
        assets: [], billingHistory: [],
      },
    ],
    leads: [
      { id: 'demo-lead-1', name: 'Daniel Mercer', company: 'Mercer Motors', value: 24000, stage: 'Proposal', owner: 'Alex Rivera' },
      { id: 'demo-lead-2', name: 'Priya Nair', company: 'Northline Logistics', value: 16500, stage: 'Qualified', owner: 'Jordan Lee' },
      { id: 'demo-lead-3', name: 'Sofia Reyes', company: 'Crestline Events', value: 8200, stage: 'New', owner: 'Alex Rivera' },
      { id: 'demo-lead-4', name: 'Amara Okafor', company: 'Lumen Studio', value: 16800, stage: 'Won', owner: 'Morgan Blake' },
      { id: 'demo-lead-5', name: 'Lucas Bennett', company: 'Bennett Auto Group', value: 19800, stage: 'Won', owner: 'Jordan Lee' },
      { id: 'demo-lead-6', name: 'Noah Kim', company: 'Vertex Property', value: 11500, stage: 'New', owner: 'Morgan Blake' },
      { id: 'demo-lead-7', name: 'Elena Vargas', company: 'Solstice Brands', value: 13400, stage: 'Qualified', owner: 'Alex Rivera' },
      { id: 'demo-lead-8', name: 'Marcus Cole', company: 'Cole & Co.', value: 9600, stage: 'Proposal', owner: 'Jordan Lee' },
    ],
    tasks: [
      { id: 'demo-task-1', title: 'Send revised proposal to Mercer Motors', priority: 'high', due: 'Today', done: false, assignee: 'Alex Rivera', value: 24000, customer: 'Mercer Motors' },
      { id: 'demo-task-2', title: 'Confirm showroom prep window with Crestline', priority: 'medium', due: 'Today', done: false, assignee: 'Alex Rivera', value: 8200, customer: 'Crestline Events' },
      { id: 'demo-task-3', title: 'Follow up on Northline referral', priority: 'high', due: dateOffset(1), done: false, assignee: 'Jordan Lee', value: 16500, customer: 'Northline Logistics' },
      { id: 'demo-task-4', title: 'Prepare monthly recap for Bennett Auto', priority: 'low', due: dateOffset(2), done: false, assignee: 'Morgan Blake', value: 1850, customer: 'Bennett Auto Group' },
      { id: 'demo-task-5', title: 'Update pricing sheet for fleet packages', priority: 'medium', due: dateOffset(-1), done: true, assignee: 'Jordan Lee', value: 0, customer: '' },
      { id: 'demo-task-6', title: 'Onboard Lumen Studio retainer', priority: 'medium', due: dateOffset(-3), done: true, assignee: 'Morgan Blake', value: 4200, customer: 'Lumen Studio' },
    ],
    inbox: [
      {
        id: 'demo-mail-1', from: 'Daniel Mercer', subject: 'Re: Fleet detailing proposal',
        preview: 'Looks solid — can you break out the ceramic coating line item?',
        body: 'Hi team,\n\nThe proposal looks solid. Could you break out the ceramic coating as a separate line item and share an updated timeline for the first batch?\n\nThanks,\nDaniel',
        time: '10:24 AM', unread: true, category: 'Work',
      },
      {
        id: 'demo-mail-2', from: 'Priya Nair', subject: 'Discovery call notes',
        preview: 'Thanks for the walkthrough yesterday. Sharing our vehicle list.',
        body: 'Hi Alex,\n\nThanks for the walkthrough yesterday. I have attached our vehicle list and would love a quote for the quarterly plan.\n\nBest,\nPriya',
        time: 'Yesterday', unread: true, category: 'Inbox',
      },
      {
        id: 'demo-mail-3', from: 'Amara Okafor', subject: 'Quick thank you',
        preview: 'The team loved the finish on the launch vehicles!',
        body: 'Hello!\n\nThe team loved the finish on the launch vehicles. Let us lock in the next retainer date for next month.\n\nWarmly,\nAmara',
        time: 'Tue', unread: false, category: 'Work',
      },
      {
        id: 'demo-mail-4', from: 'WeavrCRM Updates', subject: 'Your weekly pipeline digest',
        preview: '2 deals moved forward and 1 proposal is awaiting a reply.',
        body: 'Here is your weekly snapshot: two deals moved forward, one proposal is awaiting a reply, and three tasks are due today.',
        time: 'Mon', unread: false, category: 'Updates',
      },
      {
        id: 'demo-mail-5', from: 'Sofia Reyes', subject: 'Launch schedule',
        preview: 'We moved the event to the following Thursday.',
        body: 'Hi,\n\nWe moved the event to the following Thursday. Please let me know if the prep window still works.\n\nSofia',
        time: 'Last week', unread: false, category: 'Personal',
      },
    ],
    mailCategories: ['Inbox', 'Work', 'Personal', 'Updates'],
    chatThreads: [
      {
        id: 'demo-chat-1', name: 'Sales team', status: 'online',
        messages: [
          { id: 'demo-msg-1', author: 'Jordan Lee', text: 'Mercer Motors asked for the ceramic coating as a separate line.', time: '9:41 AM', mine: false },
          { id: 'demo-msg-2', author: 'Alex Rivera', text: 'On it — sending the revised proposal today.', time: '9:44 AM', mine: true },
          { id: 'demo-msg-3', author: 'Morgan Blake', text: 'Nice! Bennett Auto signed off on the monthly recap too.', time: '9:52 AM', mine: false },
        ],
      },
      {
        id: 'demo-chat-2', name: 'Operations', status: 'online',
        messages: [
          { id: 'demo-msg-4', author: 'Morgan Blake', text: 'Thursday showroom prep is confirmed for two bays.', time: 'Yesterday', mine: false },
        ],
      },
      {
        id: 'demo-chat-3', name: 'General', status: 'away',
        messages: [
          { id: 'demo-msg-5', author: 'Jordan Lee', text: 'Welcome to the demo workspace! Try adding a contact or moving a deal.', time: 'Monday', mine: false },
        ],
      },
    ],
    appointments: [
      { id: 'demo-appt-1', title: 'Proposal review', withPerson: 'Daniel Mercer', date: dateOffset(0), time: '10:30 AM', type: 'call', color: 'volt', value: 24000, status: 'Scheduled', performance: 'Pending', location: 'Phone' },
      { id: 'demo-appt-2', title: 'Discovery follow-up', withPerson: 'Priya Nair', date: dateOffset(1), time: '2:00 PM', type: 'meeting', color: 'blue', value: 16500, status: 'Scheduled', performance: 'Pending', location: 'Conference Room A' },
      { id: 'demo-appt-3', title: 'Showroom walkthrough', withPerson: 'Sofia Reyes', date: dateOffset(3), time: '11:00 AM', type: 'meeting', color: 'amber', value: 8200, status: 'Scheduled', performance: 'Pending', location: 'Crestline Events' },
      { id: 'demo-appt-4', title: 'Monthly recap', withPerson: 'Lucas Bennett', date: dateOffset(5), time: '9:00 AM', type: 'call', color: 'volt', value: 1850, status: 'Scheduled', performance: 'Pending', location: 'Phone' },
    ],
    notifications: [
      { id: 'demo-notif-1', text: 'Mercer Motors moved to Proposal ($24,000)', time: '35 min ago', icon: 'target' },
      { id: 'demo-notif-2', text: 'New message from Priya Nair in Inbox', time: '2 hours ago', icon: 'mail' },
      { id: 'demo-notif-3', text: 'Bennett Auto monthly recap completed', time: 'Yesterday', icon: 'check' },
    ],
    training: [
      { id: 'demo-course-1', title: 'Consultative Selling', desc: 'Discover client needs and build lasting deals.', progress: 75, color: '#c6ff00', icon: 'trend' },
      { id: 'demo-course-2', title: 'Product & Detailing Craft', desc: 'Packages, finishes and quality standards.', progress: 100, color: '#7fd1ff', icon: 'award' },
      { id: 'demo-course-3', title: 'Pipeline Discipline', desc: 'Keep every opportunity moving forward.', progress: 50, color: '#ffcf5c', icon: 'target' },
      { id: 'demo-course-4', title: 'Client Communication', desc: 'Clear, warm follow-ups that close.', progress: 25, color: '#7ee2a8', icon: 'book' },
    ],
    budgets: [
      { id: 'demo-budget-1', name: 'Marketing', spent: 2450, total: 5000 },
      { id: 'demo-budget-2', name: 'Supplies', spent: 1820, total: 3000 },
      { id: 'demo-budget-3', name: 'Travel', spent: 940, total: 2000 },
      { id: 'demo-budget-4', name: 'Equipment', spent: 3600, total: 4000 },
    ],
    members: [
      { id: 'demo-member-1', name: 'Alex Rivera', email: 'alex@demo.weavrcrm.example', role: 'Manager', active: true },
      { id: 'demo-member-2', name: 'Jordan Lee', email: 'jordan@demo.weavrcrm.example', role: 'Member', active: true },
      { id: 'demo-member-3', name: 'Morgan Blake', email: 'morgan@demo.weavrcrm.example', role: 'Member', active: true },
      { id: 'demo-member-4', name: 'Sam Patel', email: 'sam@demo.weavrcrm.example', role: 'Member', active: false },
    ],
    feedback: [
      { id: 'demo-feedback-1', author: 'Jordan Lee', type: 'Idea', message: 'Add a template library for follow-up emails.', status: 'New', createdAt: dateOffset(-2) },
      { id: 'demo-feedback-2', author: 'Morgan Blake', type: 'Praise', message: 'The pipeline view makes weekly check-ins so much faster.', status: 'Reviewed', createdAt: dateOffset(-5) },
      { id: 'demo-feedback-3', author: 'Alex Rivera', type: 'Question', message: 'Can we export the process report as CSV?', status: 'Planned', createdAt: dateOffset(-9) },
      { id: 'demo-feedback-4', author: 'Sam Patel', type: 'Idea', message: 'Quick-add button on the calendar would be handy.', status: 'Closed', createdAt: dateOffset(-14) },
    ],
    navVisibility: {},
    processLogs: [
      { id: 'demo-process-1', job: 'Detail & polish', startedAt: new Date(Date.now() - 3_600_000).toISOString(), endedAt: new Date(Date.now() - 2_400_000).toISOString(), durationMs: 3_600_000 },
      { id: 'demo-process-2', job: 'Final inspection', startedAt: new Date(Date.now() - 1_800_000).toISOString(), endedAt: new Date(Date.now() - 1_500_000).toISOString(), durationMs: 1_800_000 },
    ],
    vendors: [
      { id: 'demo-vendor-1', name: 'Gleam Supply Co.', contact: 'Rachel Adams', email: 'orders@gleamsupply.example', phone: '+1 (800) 555-0124', category: 'Products' },
      { id: 'demo-vendor-2', name: 'Metro Cleaners', contact: 'Owen Brooks', email: 'hello@metrocleaners.example', phone: '+1 (800) 555-0188', category: 'Laundry' },
      { id: 'demo-vendor-3', name: 'AutoFixtures Ltd.', contact: 'Lena Park', email: 'sales@autofixtures.example', phone: '+1 (800) 555-0140', category: 'Equipment' },
    ],
    services: [
      { id: 'demo-service-1', name: 'Exterior Detail', description: 'Wash, clay, polish and sealant.', price: 250, duration: '3 hours', active: true },
      { id: 'demo-service-2', name: 'Ceramic Coating', description: 'Multi-year paint protection.', price: 950, duration: '1 day', active: true },
      { id: 'demo-service-3', name: 'Interior Refresh', description: 'Deep clean and fabric protection.', price: 180, duration: '2 hours', active: true },
    ],
    curricula: [
      { id: 'demo-curriculum-1', name: 'Sales Foundations', description: 'Core skills for new team members.', level: 'Beginner' },
      { id: 'demo-curriculum-2', name: 'Advanced Detailing', description: 'Paint correction and protection.', level: 'Advanced' },
    ],
    lessons: [
      { id: 'demo-lesson-1', title: 'Opening the conversation', course: 'Sales Foundations', duration: '12 min', completed: true },
      { id: 'demo-lesson-2', title: 'Qualifying a fleet lead', course: 'Sales Foundations', duration: '18 min', completed: false },
      { id: 'demo-lesson-3', title: 'Paint correction basics', course: 'Advanced Detailing', duration: '22 min', completed: true },
      { id: 'demo-lesson-4', title: 'Ceramic coating prep', course: 'Advanced Detailing', duration: '16 min', completed: false },
    ],
    categories: [
      { id: 'demo-category-1', name: 'Sales', description: 'Deals, proposals and follow-ups' },
      { id: 'demo-category-2', name: 'Craft', description: 'Detailing techniques and standards' },
      { id: 'demo-category-3', name: 'Operations', description: 'Scheduling, vendors and process' },
    ],
    assignments: [
      { id: 'demo-assignment-1', title: 'Complete Sales Foundations', member: 'Jordan Lee', due: dateOffset(4), status: 'In Progress' },
      { id: 'demo-assignment-2', title: 'Ceramic coating certification', member: 'Morgan Blake', due: dateOffset(7), status: 'Assigned' },
      { id: 'demo-assignment-3', title: 'Onboarding checklist', member: 'Alex Rivera', due: dateOffset(-2), status: 'Done' },
    ],
    requests: [
      { id: 'demo-request-1', name: 'Showroom package', contact: 'Sofia Reyes', status: 'Contacted', source: 'Website', date: dateOffset(-4) },
      { id: 'demo-request-2', name: 'Executive fleet quote', contact: 'Noah Kim', status: 'New', source: 'Referral', date: dateOffset(-1) },
      { id: 'demo-request-3', name: 'Monthly retainer', contact: 'Amara Okafor', status: 'Converted', source: 'Referral', date: dateOffset(-20) },
    ],
    quotes: [
      { id: 'demo-quote-1', name: 'Fleet detailing — 12 vehicles', contact: 'Daniel Mercer', status: 'Sent', value: 24000, date: dateOffset(-2) },
      { id: 'demo-quote-2', name: 'Quarterly logistics plan', contact: 'Priya Nair', status: 'Draft', value: 16500, date: dateOffset(-1) },
      { id: 'demo-quote-3', name: 'Annual retainer', contact: 'Amara Okafor', status: 'Accepted', value: 16800, date: dateOffset(-18) },
    ],
    workSessions: [
      {
        id: 'demo-session-1',
        checkIn: new Date(Date.now() - 32_400_000).toISOString(),
        checkOut: new Date(Date.now() - 23_400_000).toISOString(),
        hours: 2.5,
        proofName: 'showroom-report.pdf',
        proofUrl: '',
      },
    ],
  }
}
