'use client';

import { useState, useEffect } from 'react';
import { useDashboardStore } from '@/store/dashboardStore';
import { AddWidgetModal } from '@/components/dashboard/AddWidgetModal';
import { WidgetRenderer } from '@/components/dashboard/WidgetRenderer';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { EmptyDashboard } from '@/components/dashboard/EmptyDashboard';

export default function DashboardPage() {
  const { widgets, theme } = useDashboardStore();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white">Loading Dashboard...</div>
    </div>;
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <DashboardHeader onAddWidget={() => setIsAddModalOpen(true)} />
      
      {/* Main Content */}
      <main className="p-6">
        <div className="max-w-7xl mx-auto">
          {widgets.length === 0 ? (
            <EmptyDashboard onAddWidget={() => setIsAddModalOpen(true)} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {widgets.map((widget) => (
                <WidgetRenderer key={widget.id} widget={widget} />
              ))}
              
              {/* Add Widget Card */}
              <div 
                onClick={() => setIsAddModalOpen(true)}
                className="border-2 border-dashed border-gray-700 hover:border-green-500 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer transition-colors group"
              >
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mb-3 group-hover:bg-green-500 transition-colors">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <h3 className="text-white font-medium mb-1">Add Widget</h3>
                <p className="text-gray-400 text-sm text-center">Connect to a finance API and create a custom widget</p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add Widget Modal */}
      <AddWidgetModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}
