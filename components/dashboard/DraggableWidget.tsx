import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Widget } from '@/types';
import { WidgetRenderer } from './WidgetRenderer';

interface DraggableWidgetProps {
  widget: Widget;
}

export const DraggableWidget: React.FC<DraggableWidgetProps> = ({ widget }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`transition-opacity duration-200 ${
        isDragging ? 'z-50 cursor-grabbing' : 'cursor-grab'
      }`}
      {...attributes}
      {...listeners}
    >
      <WidgetRenderer widget={widget} />
    </div>
  );
};
