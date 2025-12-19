export interface User {
  id: string
  email: string
  name: string
  role: 'USER' | 'ADMIN'
  createdAt?: string
}

export interface Message {
  id: string
  content: string
  toxicityScore: number
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
  createdAt: string
  analysisMethod?: string
  details?: Record<string, number>
}

export interface Report {
  id: string
  messageId: string
  reason: string
  isAnonymous: boolean
  isReviewed: boolean
  createdAt: string
  message?: Message
}

export interface DashboardStats {
  overview: {
    totalMessages: number
    totalReports: number
    pendingReports: number
  }
  riskLevelDistribution: Array<{
    level: string
    count: number
  }>
  topToxicKeywords: Array<{
    keyword: string
    count: number
  }>
}

