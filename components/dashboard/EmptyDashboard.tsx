import React from 'react';

interface EmptyDashboardProps {
  onAddWidget: () => void;
}

export const EmptyDashboard: React.FC<EmptyDashboardProps> = ({ onAddWidget }) => {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 bg-gray-800 rounded-lg flex items-center justify-center mx-auto mb-6">
        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      </div>
      
      <h2 className="text-2xl font-bold text-white mb-3">Build Your Finance Dashboard</h2>
      <p className="text-gray-400 mb-8 max-w-md mx-auto">
        Create custom widgets by connecting to any finance API. Track stocks, crypto, forex, commodities, or economic indicators.
      </p>
      
      <button
        onClick={onAddWidget}
        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Your First Widget
      </button>
    </div>
  );
};
