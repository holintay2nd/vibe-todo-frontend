import React from 'react';

const TodoStats = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="card mb-6 animate-fade-in">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">통계</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="bg-gray-200 h-16 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const statCards = [
    {
      title: '전체 할일',
      value: stats.total,
      color: 'bg-blue-500'
    },
    {
      title: '완료된 할일',
      value: stats.completed,
      color: 'bg-green-500'
    },
    {
      title: '미완료 할일',
      value: stats.incomplete,
      color: 'bg-yellow-500'
    },
    {
      title: '완료율',
      value: `${stats.completionRate}%`,
      color: 'bg-purple-500'
    }
  ];


  return (
    <div>
      {/* 기본 통계 */}
      <div className="card">
        <div className="stats-section">
          <h2>할일 통계</h2>
          <div className="stats-grid">
            {statCards.map((card, index) => (
              <div key={index} className="stat-card">
                <p className="stat-title">{card.title}</p>
                <p className="stat-value">{card.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default TodoStats;
