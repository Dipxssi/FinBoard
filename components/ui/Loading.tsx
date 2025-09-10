import React from 'react';
import { cn } from '@/lib/utils';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export const Loading: React.FC<LoadingProps> = ({ 
  size = 'md', 
  text = 'Loading...' 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6', 
    lg: 'w-8 h-8'
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={cn(
        'border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin',
        sizeClasses[size]
      )} />
      {text && (
        <p className="text-gray-600 dark:text-gray-400 text-sm animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
};
