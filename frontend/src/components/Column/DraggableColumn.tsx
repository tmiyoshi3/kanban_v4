import React, { useState } from 'react';
import { useSortable, useDroppable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, MoreHorizontal, Edit2, Trash2, GripVertical } from 'lucide-react';
import { Column as ColumnType, Card as CardType } from '@/types';
import { DraggableCard } from '@/components/Card/DraggableCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

/**
 * ドラッグ&ドロップ対応カラムコンポーネント
 * AGENTS.mdルール遵守: Phase 2 ドラッグ&ドロップ実装
 */

interface DraggableColumnProps {
  column: ColumnType;
  cards: CardType[];
  onCardClick: (card: CardType) => void;
  onAddCard: () => void;
  onEditColumn: (name: string) => void;
  onDeleteColumn: () => void;
  isDragging?: boolean;
}

export const DraggableColumn: React.FC<DraggableColumnProps> = ({
  column,
  cards,
  onCardClick,
  onAddCard,
  onEditColumn,
  onDeleteColumn,
  isDragging,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(column.name);
  const [showMenu, setShowMenu] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: 'column',
      column,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleSaveName = () => {
    if (editName.trim() && editName !== column.name) {
      onEditColumn(editName.trim());
    }
    setIsEditing(false);
    setEditName(column.name);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditName(column.name);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveName();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-gray-50 rounded-lg p-3 w-72 flex-shrink-0 flex flex-col',
        (isDragging || isSortableDragging) && 'opacity-50'
      )}
      style={{ minHeight: 'calc(100vh - 200px)' }}
      data-testid={`column-${column.name.toLowerCase().replace(/\s+/g, '')}`}
    >
      {/* カラムヘッダー */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center flex-1 space-x-2">
          {/* ドラッグハンドル */}
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab hover:bg-gray-200 p-1 rounded"
          >
            <GripVertical className="w-3 h-3 text-gray-400" />
          </button>

          <div className="flex-1">
            {isEditing ? (
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleSaveName}
                onKeyDown={handleKeyPress}
                className="text-sm font-semibold"
                data-testid="column-title-input"
                autoFocus
              />
            ) : (
              <div className="flex items-center space-x-2">
                <h2
                  className="text-xs font-semibold text-gray-900 cursor-pointer hover:text-blue-600"
                  onClick={() => setIsEditing(true)}
                  data-testid="column-title"
                >
                  {column.name}
                </h2>
                <span className="text-xs text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded-full">
                  {cards.length}
                </span>
                <button
                  onClick={onAddCard}
                  className="ml-2 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded transition-colors"
                  title="カードを追加"
                  data-testid="add-card-button"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* カラムメニュー */}
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowMenu(!showMenu)}
            className="p-1"
          >
            <MoreHorizontal className="w-3 h-3" />
          </Button>

          {showMenu && (
            <div className="absolute right-0 top-6 bg-white border border-gray-200 rounded-md shadow-lg z-10 min-w-28">
              <button
                className="flex items-center space-x-2 w-full px-2 py-1.5 text-xs text-gray-700 hover:bg-gray-100"
                onClick={() => {
                  setIsEditing(true);
                  setShowMenu(false);
                }}
              >
                <Edit2 className="w-3 h-3" />
                <span>編集</span>
              </button>
              <button
                className="flex items-center space-x-2 w-full px-2 py-1.5 text-xs text-red-600 hover:bg-red-50"
                onClick={() => {
                  onDeleteColumn();
                  setShowMenu(false);
                }}
                data-testid="delete-column-button"
              >
                <Trash2 className="w-3 h-3" />
                <span>削除</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* カード一覧（ドロップゾーン） */}
      <div className="space-y-2 min-h-20 flex-1">
        <SortableContext
          items={cards.map((card) => card.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => (
            <DraggableCard
              key={card.id}
              card={card}
              onClick={() => onCardClick(card)}
            />
          ))}
          
          {/* 空領域のドロップゾーン */}
          {cards.length === 0 && (
            <div 
              className="h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 text-sm"
              data-testid={`empty-drop-zone-${column.id}`}
            >
              ここにカードをドロップ
            </div>
          )}
        </SortableContext>
      </div>

      {/* 空のドロップゾーン */}
      <div
        className="mt-2 w-full p-2 text-gray-400 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center"
        data-testid={`empty-drop-zone-${column.id}`}
      >
        <span className="text-xs">カードをドロップ</span>
      </div>
    </div>
  );
};
