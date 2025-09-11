import React from 'react';
import { DragOverlay } from '@dnd-kit/core';
import { Widget } from '@/types';
import { WidgetRenderer } from './WidgetRenderer';

interface DragOverlayWrapperProps {
  activeWidget: Widget | null;
}

export const DragOverlayWrapper: React.FC<DragOverlayWrapperProps> = ({
  activeWidget,
}) => {
  return (
    <DragOverlay adjustScale={false}>
      {activeWidget ? (
        <div className="transform rotate-3 scale-105 shadow-2xl">
          <WidgetRenderer widget={activeWidget} />
        </div>
      ) : null}
    </DragOverlay>
  );
};
