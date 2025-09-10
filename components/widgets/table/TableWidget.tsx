import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { useSmartStockData } from '@/hooks/useSmartStockData';
import { formatPrice, formatChange, formatPercent, formatVolume, getChangeColor } from '@/lib/utils';

interface TableWidgetProps {
  symbols: string[];
  title?: string;
  className?: string;
}

export const TableWidget: React.FC<TableWidgetProps> = ({
  symbols,
  title = 'Stock Watchlist',
  className
}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<'symbol' | 'price' | 'change' | 'changePercent'>('symbol');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  const itemsPerPage = 10;

  // Filter and sort symbols
  const processedSymbols = useMemo(() => {
    return symbols
      .filter(symbol => symbol.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        // For now, just sort by symbol since we need stock data for other fields
        if (sortDirection === 'asc') {
          return a.localeCompare(b);
        } else {
          return b.localeCompare(a);
        }
      });
  }, [symbols, searchTerm, sortField, sortDirection]);

  // Paginate results
  const paginatedSymbols = processedSymbols.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const totalPages = Math.ceil(processedSymbols.length / itemsPerPage);

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <Card 
      title={title} 
      subtitle={`${processedSymbols.length} stocks`}
      className={className}
    >
      {/* Search Bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search stocks..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(0); // Reset to first page on search
          }}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                     placeholder-gray-500 dark:placeholder-gray-400"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th 
                className="text-left py-3 px-2 font-medium text-gray-900 dark:text-white cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                onClick={() => handleSort('symbol')}
              >
                Symbol {sortField === 'symbol' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-right py-3 px-2 font-medium text-gray-900 dark:text-white">Price</th>
              <th className="text-right py-3 px-2 font-medium text-gray-900 dark:text-white">Change</th>
              <th className="text-right py-3 px-2 font-medium text-gray-900 dark:text-white">Change %</th>
              <th className="text-right py-3 px-2 font-medium text-gray-900 dark:text-white">Volume</th>
              <th className="text-right py-3 px-2 font-medium text-gray-900 dark:text-white">Status</th>
            </tr>
          </thead>
          <tbody>
            {paginatedSymbols.map((symbol) => (
              <StockRow key={symbol} symbol={symbol} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
          >
            ← Previous
          </Button>
          
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  currentPage === i
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
            disabled={currentPage === totalPages - 1}
          >
            Next →
          </Button>
        </div>
      )}

      {/* Empty State */}
      {processedSymbols.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          {searchTerm ? 'No stocks found matching your search.' : 'No stocks to display.'}
        </div>
      )}
    </Card>
  );
};

// Individual Stock Row Component
const StockRow: React.FC<{ symbol: string }> = ({ symbol }) => {
  const { data, isLoading, error } = useSmartStockData(symbol);

  return (
    <tr className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
      <td className="py-3 px-2">
        <div className="font-medium text-gray-900 dark:text-white">{symbol}</div>
      </td>
      
      <td className="py-3 px-2 text-right">
        {isLoading ? (
          <div className="inline-block w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        ) : data ? (
          <span className="font-medium text-gray-900 dark:text-white">
            {formatPrice(data.price)}
          </span>
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </td>
      
      <td className="py-3 px-2 text-right">
        {isLoading ? (
          <div className="inline-block w-12 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        ) : data ? (
          <span className={getChangeColor(data.change)}>
            {formatChange(data.change)}
          </span>
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </td>
      
      <td className="py-3 px-2 text-right">
        {isLoading ? (
          <div className="inline-block w-12 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        ) : data ? (
          <span className={getChangeColor(data.changePercent)}>
            {formatPercent(data.changePercent)}
          </span>
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </td>
      
      <td className="py-3 px-2 text-right">
        {isLoading ? (
          <div className="inline-block w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        ) : data?.volume ? (
          <span className="text-gray-600 dark:text-gray-400">
            {formatVolume(data.volume)}
          </span>
        ) : (
          <span className="text-gray-400">—</span>
        )}
      </td>
      
      <td className="py-3 px-2 text-right">
        {isLoading ? (
          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
        ) : error ? (
          <div className="w-2 h-2 bg-red-500 rounded-full" title="Error loading data"></div>
        ) : data ? (
          <div className={`w-2 h-2 rounded-full ${data.isLive ? 'bg-green-500' : 'bg-yellow-500'}`} 
               title={data.isLive ? 'Live data' : 'Cached data'}></div>
        ) : (
          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
        )}
      </td>
    </tr>
  );
};
