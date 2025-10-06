import React from 'react';
import { Calendar, User, AlertCircle } from 'lucide-react';
import { Card as CardType, Priority } from '@/types';
import { cn } from '@/lib/utils';

/**
 * カードコンポーネント
 * AGENTS.mdルール遵守: Phase 2 UI実装
 */

interface CardProps {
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

export const Card: React.FC<CardProps> = ({ card, onClick, isDragging }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP', {
      month: 'short',
      day: 'numeric',
    });
  };

  const isOverdue = card.due_date && new Date(card.due_date) < new Date();

  return (
    <div
      className={cn(
        'bg-white rounded-lg border-l-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-3 space-y-2',
        priorityColors[card.priority],
        isDragging && 'opacity-50 rotate-2',
        'group'
      )}
      onClick={onClick}
      data-testid="card"
    >
      {/* カードタイトル */}
      <h3
        className="font-medium text-gray-900 line-clamp-2"
        data-testid="card-title"
      >
        {card.title}
      </h3>

      {/* カード説明 */}
      {card.description && (
        <p className="text-sm text-gray-600 line-clamp-3">
          {card.description}
        </p>
      )}

      {/* メタ情報 */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-2">
          {/* 優先度アイコン */}
          <div className="flex items-center space-x-1">
            <AlertCircle className={cn('w-3 h-3', priorityIcons[card.priority])} />
            <span className={priorityIcons[card.priority]}>
              {card.priority}
            </span>
          </div>

          {/* 期限 */}
          {card.due_date && (
            <div
              className={cn(
                'flex items-center space-x-1',
                isOverdue ? 'text-red-600' : 'text-gray-500'
              )}
              data-testid="card-due-date"
            >
              <Calendar className="w-3 h-3" />
              <span>{formatDate(card.due_date)}</span>
            </div>
          )}
        </div>

        {/* 担当者 */}
        {card.assignee_name && (
          <div
            className="flex items-center space-x-1"
            data-testid="card-assignee"
          >
            <User className="w-3 h-3" />
            <span className="truncate max-w-20">{card.assignee_name}</span>
          </div>
        )}
      </div>

      {/* 優先度インジケーター（カードの右上） */}
      <div
        className={cn(
          'absolute top-2 right-2 w-2 h-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity',
          card.priority === 'HIGH' && 'bg-red-500',
          card.priority === 'MEDIUM' && 'bg-yellow-500',
          card.priority === 'LOW' && 'bg-green-500'
        )}
        data-testid="card-priority"
      />
    </div>
  );
};




