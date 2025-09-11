import { formatValue, getValueColor } from "@/lib/dataFormatters";

interface FormattedValueProps {
  value: number;
  format: {
    type: 'number' | 'currency' | 'percentage' | 'date' | 'datetime' | 'raw';
  };
  showColorCoding?: boolean;
  className?: string;
}

export const FormattedValue: React.FC<FormattedValueProps> = ({
  value,
  format,
  showColorCoding = false,
  className = '',
}) => {
  const formattedText = formatValue(value, format);
  const colorClass = showColorCoding ? getValueColor(value, format.type) : 'text-gray-300';
  
  return (
    <span 
      className={`${colorClass} ${className} truncate max-w-full inline-block`} // ✅ Added truncate and max-width
      title={formattedText} // ✅ Show full value on hover
    >
      {formattedText}
    </span>
  );
};
