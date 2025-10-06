import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, User, AlertCircle, GripVertical } from 'lucide-react';
import { Card as CardType, Priority } from '@/types';
import { cn } from '@/lib/utils';

/**
 * ドラッグ&ドロップ対応カードコンポーネント
 * AGENTS.mdルール遵守: Phase 2 ドラッグ&ドロップ実装
 */

interface DraggableCardProps {
  card: CardType;
  onClick?: () => void;
  isDragging?: boolean;
}

const priorityColors: Record<Priority, string> = {
  HIGH: 'border-l-red-500 bg-red-50',
  MEDIUM: 'border-l-yellow-500 bg-yellow-50',
  LOW: 'border-l-green-500 bg-green-50',
};

const priorityIcons: Record<Priority, string> = {
  HIGH: 'text-red-600',
  MEDIUM: 'text-yellow-600',
  LOW: 'text-green-600',
};

export const DraggableCard: React.FC<DraggableCardProps> = ({
  card,
  onClick,
  isDragging,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: 'card',
      card,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP', {
      month: 'short',
      day: 'numeric',
    });
  };

  const isOverdue = card.due_date && new Date(card.due_date) < new Date();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        'bg-white rounded-lg border-l-4 shadow-sm hover:shadow-md transition-shadow cursor-grab p-2 space-y-1.5 relative',
        priorityColors[card.priority],
        (isDragging || isSortableDragging) && 'opacity-50 rotate-2',
        'group'
      )}
      onClick={onClick}
      data-testid="card"
    >
      {/* ドラッグインジケーター */}
      <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <GripVertical className="w-2.5 h-2.5 text-gray-400" />
      </div>

      {/* カードタイトル */}
      <h3
        className="font-medium text-gray-900 line-clamp-2 pr-5 text-xs"
        data-testid="card-title"
      >
        {card.title}
      </h3>

      {/* カード説明 */}
      {card.description && (
        <p className="text-xs text-gray-600 line-clamp-2">
          {card.description}
        </p>
      )}

      {/* メタ情報 */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-1.5">
          {/* 優先度アイコン */}
          <div className="flex items-center space-x-0.5">
            <AlertCircle className={cn('w-2.5 h-2.5', priorityIcons[card.priority])} />
            <span className={priorityIcons[card.priority]}>
              {card.priority}
            </span>
          </div>

          {/* 期限 */}
          {card.due_date && (
            <div
              className={cn(
                'flex items-center space-x-0.5',
                isOverdue ? 'text-red-600' : 'text-gray-500'
              )}
              data-testid="card-due-date"
            >
              <Calendar className="w-2.5 h-2.5" />
              <span>{formatDate(card.due_date)}</span>
            </div>
          )}
        </div>

        {/* 担当者 */}
        {card.assignee_name && (
          <div
            className="flex items-center space-x-0.5"
            data-testid="card-assignee"
          >
            <User className="w-2.5 h-2.5" />
            <span className="truncate max-w-16 text-xs">{card.assignee_name}</span>
          </div>
        )}
      </div>

      {/* 優先度インジケーター（カードの右上） */}
      <div
        className={cn(
          'absolute top-1.5 right-6 w-1.5 h-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity',
          card.priority === 'HIGH' && 'bg-red-500',
          card.priority === 'MEDIUM' && 'bg-yellow-500',
          card.priority === 'LOW' && 'bg-green-500'
        )}
        data-testid="card-priority"
      />
    </div>
  );
};
