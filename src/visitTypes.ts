export type Visit = { id: string; at: string; route: string; city?: string; country?: string; system?: string; browser?: string; source?: string }
export type VisitSummary = { todayVisits: number; todayVisitors: number; weekVisits: number; recent: Visit[] }

/** Set in a browser that has signed in to /yonetim, so the owner's own visits are not counted. */
export const OWNER_KEY = 'portfolio-owner'
export const VISIT_KEY = 'portfolio-visit-sent'
