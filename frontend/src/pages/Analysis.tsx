import { useState } from 'react'
import api from '../services/api'
import { Message } from '../types'
import RiskBadge from '../components/RiskBadge'

const Analysis = () => {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Message | null>(null)
  const [error, setError] = useState('')
  const [showReportModal, setShowReportModal] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [reportLoading, setReportLoading] = useState(false)
  const [reportError, setReportError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/messages/analyze', { content })
      setResult(response.data.data)
      setContent('')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 0.7) return 'text-red-600'
    if (score >= 0.4) return 'text-yellow-600'
    return 'text-green-600'
  }

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!result) return

    setReportError('')
    setReportLoading(true)

    try {
      await api.post('/reports', {
        messageId: result.id,
        reason: reportReason,
        isAnonymous: true
      })
      alert('Report submitted successfully!')
      setShowReportModal(false)
      setReportReason('')
    } catch (err: any) {
      setReportError(err.response?.data?.message || 'Failed to submit report')
    } finally {
      setReportLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Text Analysis</h1>
        <p className="mt-2 text-gray-600">
          Enter text to analyze for toxic content, cyberbullying, and psychological risks
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
            Text to Analyze
          </label>
          <textarea
            id="content"
            rows={8}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            placeholder="Enter the text you want to analyze for toxicity and cyberbullying..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            maxLength={5000}
          />
          <p className="mt-1 text-sm text-gray-500">{content.length}/5000 characters</p>
        </div>

        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Analyzing...' : 'Analyze Text'}
        </button>
      </form>

      {result && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Analysis Results</h2>

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Risk Level</h3>
              <RiskBadge level={result.riskLevel} score={result.toxicityScore} />
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Toxicity Score</h3>
              <div className="flex items-center space-x-2">
                <div className="flex-1 bg-gray-200 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full ${
                      result.toxicityScore >= 0.7
                        ? 'bg-red-600'
                        : result.toxicityScore >= 0.4
                        ? 'bg-yellow-600'
                        : 'bg-green-600'
                    }`}
                    style={{ width: `${result.toxicityScore * 100}%` }}
                  ></div>
                </div>
                <span className={`text-lg font-semibold ${getScoreColor(result.toxicityScore)}`}>
                  {(result.toxicityScore * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            {result.analysisMethod && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Analysis Method</h3>
                <p className="text-gray-900">
                  {result.analysisMethod === 'perspective' ? 'Google Perspective API' : 'Keyword-based Analysis'}
                </p>
              </div>
            )}

            {result.details && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Detailed Scores</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(result.details).map(([key, value]) => (
                    <div key={key} className="bg-gray-50 p-3 rounded">
                      <p className="text-xs text-gray-500 uppercase">{key.replace(/_/g, ' ')}</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {typeof value === 'number' ? (value * 100).toFixed(1) : value}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t flex justify-between items-center">
              <p className="text-sm text-gray-500">
                Analyzed on {new Date(result.createdAt).toLocaleString()}
              </p>
              <button
                onClick={() => setShowReportModal(true)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-md"
              >
                Report Content
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && result && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Report Content</h2>
            {reportError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                {reportError}
              </div>
            )}
            <form onSubmit={handleReport}>
              <div className="mb-4">
                <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Reporting
                </label>
                <textarea
                  id="reason"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Please explain why you are reporting this content..."
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  required
                  minLength={5}
                  maxLength={500}
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowReportModal(false)
                    setReportReason('')
                    setReportError('')
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reportLoading || !reportReason.trim()}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md disabled:opacity-50"
                >
                  {reportLoading ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Analysis

