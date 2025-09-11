import React, { useState } from 'react';
import { Settings, MoreVertical } from 'lucide-react';
import { Widget } from '@/types';
import { WidgetSettings } from './WidgetSettings';

interface WidgetWrapperProps {
  widget: Widget;
  children: React.ReactNode;
}

export const WidgetWrapper: React.FC<WidgetWrapperProps> = ({ 
  widget, 
  children 
}) => {
  const [showSettings, setShowSettings] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="relative group">
      {/* Widget Content */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors relative">
        
        {/* Settings Button visible on hover using group-hover classes */}
        <div className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 bg-gray-700/90 hover:bg-gray-600 rounded-lg transition-colors shadow-lg backdrop-blur-sm border border-gray-600"
              title="Widget options"
            >
              <MoreVertical className="w-4 h-4 text-gray-300" />
            </button>
            
            {/* Dropdown Menu */}
            {showMenu && (
              <div className="absolute top-full right-0 mt-2 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1 min-w-[140px] z-30">
                <button
                  onClick={() => {
                    setShowSettings(true);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 flex items-center gap-2 transition-colors"
                >
                  <Settings className="w-3 h-3" />
                  Settings
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Widget Content */}
        {children}
      </div>

      {/* Settings Modal */}
      <WidgetSettings
        widget={widget}
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
      
      {/* Click outside to close menu */}
      {showMenu && (
        <div 
          className="fixed inset-0 z-10" 
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
};
