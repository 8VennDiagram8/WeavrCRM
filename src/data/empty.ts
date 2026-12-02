import type { DBShape } from '../types'

/** A blank workspace. Records only exist once the user (or Supabase) creates them. */
export const emptyDB = (): DBShape => ({
  contacts: [],
  leads: [],
  tasks: [],
  inbox: [],
  mailCategories: [],
  chatThreads: [],
  appointments: [],
  notifications: [],
  training: [],
  budgets: [],
  members: [],
  feedback: [],
  navVisibility: {},
  processLogs: [],
  vendors: [],
  services: [],
  curricula: [],
  lessons: [],
  categories: [],
  assignments: [],
  requests: [],
  quotes: [],
  workSessions: [],
})
