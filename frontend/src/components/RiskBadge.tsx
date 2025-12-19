interface RiskBadgeProps {
  level: 'LOW' | 'MEDIUM' | 'HIGH'
  score?: number
}

const RiskBadge: React.FC<RiskBadgeProps> = ({ level, score }) => {
  const getColorClasses = () => {
    switch (level) {
      case 'HIGH':
        return 'bg-red-100 text-red-800 border-red-300'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'LOW':
        return 'bg-green-100 text-green-800 border-green-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getColorClasses()}`}
    >
      {level}
      {score !== undefined && (
        <span className="ml-2 text-xs">({(score * 100).toFixed(1)}%)</span>
      )}
    </span>
  )
}

export default RiskBadge

