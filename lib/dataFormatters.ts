export interface FormatterOptions {
  type: 'currency' | 'percentage' | 'number' | 'date' | 'datetime' | 'raw';
  currency?: string;
  locale?: string;
  precision?: number;
}

export const formatValue = (value: any, options: FormatterOptions): string => {
  if (value == null || value === undefined) return 'N/A';
  
  const { type, currency = 'USD', locale = 'en-US', precision = 2 } = options;
  
  switch (type) {
    case 'currency': {
      const num = parseFloat(value);
      if (isNaN(num)) return String(value);
      
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
      }).format(num);
    }
    
    case 'percentage': {
      const num = parseFloat(value);
      if (isNaN(num)) return String(value);
      
      return `${num.toFixed(precision)}%`;
    }
    
    case 'number': {
      const num = parseFloat(value);
      if (isNaN(num)) return String(value);
      
      return new Intl.NumberFormat(locale, {
        minimumFractionDigits: precision,
        maximumFractionDigits: precision,
      }).format(num);
    }
    
    case 'date': {
      const date = new Date(value);
      if (isNaN(date.getTime())) return String(value);
      
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(date);
    }
    
    case 'datetime': {
      const date = new Date(value);
      if (isNaN(date.getTime())) return String(value);
      
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    }
    
    default:
      return String(value);
  }
};

// Color coding for financial data
export const getValueColor = (value: any, type: string): string => {
  if (type !== 'currency' && type !== 'percentage' && type !== 'number') {
    return 'text-gray-300';
  }
  
  const num = parseFloat(value);
  if (isNaN(num)) return 'text-gray-300';
  
  if (num > 0) return 'text-green-400';
  if (num < 0) return 'text-red-400';
  return 'text-gray-300';
};
