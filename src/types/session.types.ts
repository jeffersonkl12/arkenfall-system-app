export interface NewSessionData {
  title: string
  description: string
}

export type SessionStatus = 'active' | 'completed'

export interface CampaignSession extends NewSessionData {
  id: string
  status: SessionStatus
}
