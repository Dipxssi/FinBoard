import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Stock data formatting utilities
export const formatPrice = (price: number) => `$${price.toFixed(2)}`;
export const formatChange = (change: number) => `${change >= 0 ? '+' : ''}${change.toFixed(2)}`;
export const formatPercent = (percent: number) => `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
export const formatVolume = (volume: number) => {
  if (volume >= 1e9) return `${(volume / 1e9).toFixed(1)}B`;
  if (volume >= 1e6) return `${(volume / 1e6).toFixed(1)}M`;
  if (volume >= 1e3) return `${(volume / 1e3).toFixed(1)}K`;
  return volume.toLocaleString();
};

export const getChangeColor = (change: number) => 
  change >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

export const getChangeColorBg = (change: number) => 
  change >= 0 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20';

// Time formatting
export const formatTimeAgo = (timestamp: number) => {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
};

// Generate unique IDs
export const generateId = () => `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
