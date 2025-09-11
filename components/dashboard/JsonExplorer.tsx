import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Eye, EyeOff, CheckSquare, Square } from 'lucide-react';

interface JsonNode {
  key: string;
  value: any;
  path: string;
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  children?: JsonNode[];
}

interface JsonExplorerProps {
  data: any;
  selectedFields: string[];
  onFieldToggle: (path: string, selected: boolean) => void;
  onPreview: (path: string) => void;
}

export const JsonExplorer: React.FC<JsonExplorerProps> = ({
  data,
  selectedFields,
  onFieldToggle,
  onPreview,
}) => {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));

  const buildJsonTree = (obj: any, parentPath = ''): JsonNode[] => {
  const nodes: JsonNode[] = [];

  Object.entries(obj || {}).forEach(([key, value]) => {
    const path = parentPath ? `${parentPath}.${key}` : key;
  
    let type: JsonNode['type'];
    
    if (Array.isArray(value)) {
      type = 'array';
    } else if (value === null) {
      type = 'null';
    } else {
      const t = typeof value;
      if (t === 'string' || t === 'number' || t === 'boolean' || t === 'object') {
        type = t;
      } else {
        type = 'string';
      }
    }

    const node: JsonNode = {
      key,
      value,
      path,
      type, 
    };

    if (type === 'object' || type === 'array') {
      node.children = buildJsonTree(value, path);
    }

    nodes.push(node);
  });

  return nodes;
};

  const toggleExpanded = (path: string) => {
    const newExpanded = new Set(expandedNodes);
    if (expandedNodes.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedNodes(newExpanded);
  };

  const isSelected = (path: string) => selectedFields.includes(path);

  const renderValue = (node: JsonNode) => {
    switch (node.type) {
      case 'string':
        return <span className="text-green-400">"{String(node.value)}"</span>;
      case 'number':
        return <span className="text-blue-400">{node.value}</span>;
      case 'boolean':
        return <span className="text-yellow-400">{String(node.value)}</span>;
      case 'null':
        return <span className="text-gray-400">null</span>;
      case 'array':
        return <span className="text-purple-400">[{node.value?.length || 0} items]</span>;
      case 'object':
        return <span className="text-orange-400">{`{${Object.keys(node.value || {}).length} props}`}</span>;
      default:
        return <span className="text-gray-400">{String(node.value)}</span>;
    }
  };

  const renderNode = (node: JsonNode, level = 0): React.ReactNode => {
    const isExpanded = expandedNodes.has(node.path);
    const hasChildren = node.children && node.children.length > 0;
    const selected = isSelected(node.path);

    return (
      <div key={node.path} className="select-none">
        <div 
          className="flex items-center gap-2 py-1 px-2 hover:bg-gray-700 rounded group"
          style={{ paddingLeft: `${level * 20 + 8}px` }}
        >
          {/* Expand/Collapse Icon */}
          <div className="w-4 h-4 flex items-center justify-center">
            {hasChildren ? (
              <button
                onClick={() => toggleExpanded(node.path)}
                className="text-gray-400 hover:text-white"
              >
                {isExpanded ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
              </button>
            ) : null}
          </div>

          {/* Selection Checkbox */}
          <button
            onClick={() => onFieldToggle(node.path, !selected)}
            className="w-4 h-4 flex items-center justify-center"
          >
            {selected ? (
              <CheckSquare className="w-3 h-3 text-green-400" />
            ) : (
              <Square className="w-3 h-3 text-gray-500 hover:text-gray-300" />
            )}
          </button>

          {/* Field Name */}
          <span className="text-cyan-300 font-mono text-sm">
            {node.key}:
          </span>

          {/* Field Value */}
          <div className="flex-1 text-sm font-mono">
            {renderValue(node)}
          </div>

          {/* Preview Button */}
          {(node.type === 'string' || node.type === 'number') && (
            <button
              onClick={() => onPreview(node.path)}
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-blue-400 transition-opacity"
              title="Preview this field"
            >
              <Eye className="w-3 h-3" />
            </button>
          )}

          {/* Field Type Badge */}
          <span className={`px-1.5 py-0.5 text-xs rounded text-gray-900 font-medium ${
            node.type === 'string' ? 'bg-green-300' :
            node.type === 'number' ? 'bg-blue-300' :
            node.type === 'boolean' ? 'bg-yellow-300' :
            node.type === 'array' ? 'bg-purple-300' :
            node.type === 'object' ? 'bg-orange-300' :
            'bg-gray-300'
          }`}>
            {node.type}
          </span>
        </div>

        {/* Children */}
        {hasChildren && isExpanded && (
          <div className="ml-4">
            {node.children?.map(child => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const jsonTree = buildJsonTree(data);

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 max-h-96 overflow-auto">
      <div className="p-3 border-b border-gray-700">
        <h3 className="text-white font-medium text-sm">API Response Structure</h3>
        <p className="text-gray-400 text-xs mt-1">
          Select fields to include in your widget. Click the eye icon to preview values.
        </p>
      </div>
      
      <div className="p-2">
        {jsonTree.length > 0 ? (
          <div className="space-y-1">
            {jsonTree.map(node => renderNode(node))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Test your API to explore the data structure</p>
          </div>
        )}
      </div>
    </div>
  );
};
