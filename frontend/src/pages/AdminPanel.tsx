import { useEffect, useState } from 'react'
import api from '../services/api'
import { Report, Message } from '../types'
import RiskBadge from '../components/RiskBadge'

const AdminPanel = () => {
  const [reports, setReports] = useState<Report[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [activeTab, setActiveTab] = useState<'reports' | 'messages'>('reports')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (activeTab === 'reports') {
      fetchReports()
    } else {
      fetchMessages()
    }
  }, [activeTab])

  const fetchReports = async () => {
    try {
      const response = await api.get('/admin/reports')
      setReports(response.data.reports)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async () => {
    try {
      const response = await api.get('/admin/messages')
      setMessages(response.data.messages)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load messages')
    } finally {
      setLoading(false)
    }
  }

  const handleMarkReviewed = async (reportId: string) => {
    try {
      await api.patch(`/admin/reports/${reportId}/review`)
      fetchReports()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to mark report as reviewed')
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
        <p className="mt-2 text-gray-600">Manage reports and review message analyses</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('reports')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'reports'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Reports ({reports.filter((r) => !r.isReviewed).length} pending)
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'messages'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            All Messages
          </button>
        </nav>
      </div>

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="bg-white p-6 rounded-lg shadow-md text-center text-gray-500">
              No reports found
            </div>
          ) : (
            reports.map((report) => (
              <div key={report.id} className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      Reported {new Date(report.createdAt).toLocaleString()}
                    </p>
                    {report.isAnonymous ? (
                      <span className="inline-block mt-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                        Anonymous
                      </span>
                    ) : (
                      <p className="text-sm text-gray-700 mt-1">By: {report.user?.name || 'Unknown'}</p>
                    )}
                  </div>
                  {report.isReviewed ? (
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                      Reviewed
                    </span>
                  ) : (
                    <button
                      onClick={() => handleMarkReviewed(report.id)}
                      className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded-md"
                    >
                      Mark as Reviewed
                    </button>
                  )}
                </div>
                <div className="mb-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Reason:</h3>
                  <p className="text-gray-700">{report.reason}</p>
                </div>
                {report.message && (
                  <div className="border-t pt-4">
                    <h3 className="font-semibold text-gray-900 mb-2">Reported Message:</h3>
                    <p className="text-gray-700 mb-2">{report.message.content}</p>
                    <div className="flex items-center space-x-2">
                      <RiskBadge level={report.message.riskLevel} score={report.message.toxicityScore} />
                      <span className="text-sm text-gray-500">
                        Score: {(report.message.toxicityScore * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Messages Tab */}
      {activeTab === 'messages' && (
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="bg-white p-6 rounded-lg shadow-md text-center text-gray-500">
              No messages found
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      {new Date(message.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <RiskBadge level={message.riskLevel} score={message.toxicityScore} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Content:</h3>
                  <p className="text-gray-700 mb-2">{message.content}</p>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-gray-500">
                      Toxicity: <span className="font-semibold">{(message.toxicityScore * 100).toFixed(1)}%</span>
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default AdminPanel

