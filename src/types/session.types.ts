export interface NewSessionData {
  title: string
  description: string
}

export type SessionStatus = 'active' | 'completed'

export interface Session extends NewSessionData {
  id: string
  status: SessionStatus
}
