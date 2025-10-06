import React, { useEffect, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  getFirstCollision,
  pointerWithin,
  rectIntersection,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus, Settings } from 'lucide-react';
import { useBoardStore } from '@/stores/boardStore';
import { DraggableColumn } from '@/components/Column/DraggableColumn';
import { DraggableCard } from '@/components/Card/DraggableCard';
import { CardDetailModal } from '@/components/Card/CardDetailModal';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Card as CardType, Column as ColumnType } from '@/types';

/**
 * ドラッグ&ドロップ対応ボードコンポーネント
 * AGENTS.mdルール遵守: Phase 2 ドラッグ&ドロップ実装
 */

interface DraggableBoardProps {
  boardId: string;
}

export const DraggableBoard: React.FC<DraggableBoardProps> = ({ boardId }) => {
  const {
    currentBoard,
    columns,
    cards,
    ui,
    loadBoard,
    createColumn,
    updateColumn,
    moveColumn,
    deleteColumn,
    createCard,
    updateCard,
    deleteCard,
    moveCard,
    setSelectedCard,
    setCardModalOpen,
    setCardDetailModalOpen,
    setCreateCardModalOpen,
    setCreateColumnModalOpen,
  } = useBoardStore();

  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedColumnId, setSelectedColumnId] = useState<string>('');
  const [newColumnName, setNewColumnName] = useState('');
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardDescription, setNewCardDescription] = useState('');

  // ドラッグセンサー設定
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // ボードデータは親コンポーネントで読み込み済み

  // カラムごとのカード取得
  const getCardsByColumn = (columnId: string) => {
    return cards
      .filter((card) => card.column_id === columnId)
      .sort((a, b) => a.position - b.position);
  };

  // ドラッグ開始
  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  // ドラッグ中
  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // カードの移動処理
    if (active.data.current?.type === 'card') {
      const activeCard = cards.find((card) => card.id === activeId);
      const overCard = cards.find((card) => card.id === overId);
      
      if (!activeCard) return;

      // 異なるカラム間での移動
      if (overCard && activeCard.column_id !== overCard.column_id) {
        // 楽観的更新（UI即座更新）
        const updatedCards = cards.map((card) => {
          if (card.id === activeId) {
            return { ...card, column_id: overCard.column_id };
          }
          return card;
        });
        // TODO: 楽観的更新の実装
      }
    }
  };

  // 精密な位置計算ヘルパー関数
  const calculatePrecisePosition = (event: DragEndEvent) => {
    const { active, over } = event;
    
    console.log('calculatePrecisePosition - event data:', {
      active: { id: active.id, data: active.data.current },
      over: over ? { id: over.id, data: over.data.current } : null
    });
    
    if (!over || active.data.current?.type !== 'card') return null;

    const activeCard = cards.find((card) => card.id === active.id);
    if (!activeCard) return null;

    const overId = over.id as string;
    let targetColumnId = activeCard.column_id;
    let targetPosition = activeCard.position;

    // カラムへのドロップ（空領域）
    if (over.data.current?.type === 'column') {
      console.log('Dropping on column:', overId);
      targetColumnId = overId;
      const targetColumnCards = getCardsByColumn(overId);
      
      if (targetColumnCards.length === 0) {
        // 空のカラム
        targetPosition = 0;
      } else {
        // 最後の位置に追加
        targetPosition = targetColumnCards.length;
      }
    }
    // カードへのドロップ
    else if (over.data.current?.type === 'card') {
      console.log('Dropping on card:', overId);
      const overCard = cards.find((card) => card.id === overId);
      if (!overCard) {
        console.error('Over card not found:', overId);
        return null;
      }
      
      targetColumnId = overCard.column_id;
      targetPosition = overCard.position;
    }
    else {
      console.log('Unknown drop target type:', over.data.current?.type);
      // フォールバック：元の位置を維持
    }

    console.log('calculatePrecisePosition result:', { targetColumnId, targetPosition });
    return { targetColumnId, targetPosition };
  };

  // ドラッグ終了
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // カラムの並び替え
    if (active.data.current?.type === 'column' && over.data.current?.type === 'column') {
      const oldIndex = columns.findIndex((col) => col.id === activeId);
      const newIndex = columns.findIndex((col) => col.id === overId);

      if (oldIndex !== newIndex) {
        // 専用のmoveColumnメソッドを使用
        await moveColumn(activeId, newIndex);
      }
    }

    // カードの移動（精密位置計算）
    if (active.data.current?.type === 'card') {
      const activeCard = cards.find((card) => card.id === activeId);
      if (!activeCard) return;

      const positionResult = calculatePrecisePosition(event);
      if (!positionResult) return;

      const { targetColumnId, targetPosition } = positionResult;

      // 移動実行（位置調整はバックエンドで処理）
      if (targetColumnId !== activeCard.column_id || targetPosition !== activeCard.position) {
        console.log('DraggableBoard - Moving card:', {
          cardId: activeId,
          from: { columnId: activeCard.column_id, position: activeCard.position },
          to: { columnId: targetColumnId, position: targetPosition },
          activeCard: activeCard,
          positionResult: positionResult
        });
        
        // 値の検証
        if (!targetColumnId) {
          console.error('targetColumnId is null or undefined!');
          return;
        }
        if (targetPosition === null || targetPosition === undefined) {
          console.error('targetPosition is null or undefined!');
          return;
        }
        
        await moveCard(activeId, targetColumnId, targetPosition);
      }
    }
  };

  // カードクリックハンドラー
  const handleCardClick = (card: CardType) => {
    setSelectedCard(card);
    setCardDetailModalOpen(true);
  };

  // カード追加ハンドラー
  const handleAddCard = (columnId: string) => {
    setSelectedColumnId(columnId);
    setCreateCardModalOpen(true);
  };

  // カード作成ハンドラー
  const handleCreateCard = async () => {
    if (newCardTitle.trim() && selectedColumnId) {
      await createCard(selectedColumnId, newCardTitle.trim(), newCardDescription.trim());
      setNewCardTitle('');
      setNewCardDescription('');
      setCreateCardModalOpen(false);
    }
  };

  // カラム追加ハンドラー
  const handleCreateColumn = async () => {
    if (newColumnName.trim()) {
      await createColumn(newColumnName.trim());
      setNewColumnName('');
      setCreateColumnModalOpen(false);
    }
  };

  // カラム編集ハンドラー
  const handleEditColumn = async (columnId: string, name: string) => {
    const column = columns.find((c) => c.id === columnId);
    if (column) {
      await updateColumn(columnId, name, column.position);
    }
  };

  // カラム削除ハンドラー
  const handleDeleteColumn = async (columnId: string) => {
    if (window.confirm('このカラムとすべてのカードを削除しますか？')) {
      await deleteColumn(columnId);
    }
  };

  // アクティブなアイテム取得
  const activeColumn = activeId ? columns.find((col) => col.id === activeId) : null;
  const activeCard = activeId ? cards.find((card) => card.id === activeId) : null;

  if (ui.isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">読み込み中...</div>
      </div>
    );
  }

  if (!currentBoard) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">ボードが見つかりません</div>
      </div>
    );
  }

  const sortedColumns = columns.sort((a, b) => a.position - b.position);

  return (
    <div className="h-full flex flex-col">
      {/* ボードヘッダー */}
      <div className="flex items-center justify-between p-4 border-b bg-white">
        <div>
          <h1
            className="text-lg font-bold text-gray-900"
            data-testid="board-title"
          >
            {currentBoard.name}
          </h1>
          {currentBoard.description && (
            <p className="text-sm text-gray-600 mt-1">{currentBoard.description}</p>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="secondary"
            onClick={() => setCreateColumnModalOpen(true)}
            data-testid="add-column-button"
            className="text-sm"
          >
            <Plus className="w-3 h-3 mr-1" />
            カラム追加
          </Button>
          <Button variant="ghost" className="text-sm">
            <Settings className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* エラー表示 */}
      {ui.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 mx-4 mt-3 rounded text-sm">
          {ui.error}
        </div>
      )}

      {/* ドラッグ&ドロップコンテキスト */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        {/* ボードコンテンツ */}
        <div className="flex-1 overflow-x-auto overflow-y-auto">
          <div className="flex space-x-4 p-4 min-w-max">
            <SortableContext
              items={sortedColumns.map((col) => col.id)}
              strategy={horizontalListSortingStrategy}
            >
              {sortedColumns.map((column) => (
                <DraggableColumn
                  key={column.id}
                  column={column}
                  cards={getCardsByColumn(column.id)}
                  onCardClick={handleCardClick}
                  onAddCard={() => handleAddCard(column.id)}
                  onEditColumn={(name) => handleEditColumn(column.id, name)}
                  onDeleteColumn={() => handleDeleteColumn(column.id)}
                />
              ))}
            </SortableContext>
          </div>
        </div>

        {/* ドラッグオーバーレイ */}
        <DragOverlay>
          {activeColumn && (
            <DraggableColumn
              column={activeColumn}
              cards={getCardsByColumn(activeColumn.id)}
              onCardClick={() => {}}
              onAddCard={() => {}}
              onEditColumn={() => {}}
              onDeleteColumn={() => {}}
              isDragging
            />
          )}
          {activeCard && (
            <DraggableCard
              card={activeCard}
              onClick={() => {}}
              isDragging
            />
          )}
        </DragOverlay>
      </DndContext>

      {/* カード作成モーダル */}
      <Modal
        isOpen={ui.isCreateCardModalOpen}
        onClose={() => setCreateCardModalOpen(false)}
        title="新しいカード"
      >
        <div className="space-y-4">
          <Input
            label="タイトル"
            value={newCardTitle}
            onChange={(e) => setNewCardTitle(e.target.value)}
            placeholder="カードのタイトルを入力"
            data-testid="card-title-input"
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              説明
            </label>
            <textarea
              value={newCardDescription}
              onChange={(e) => setNewCardDescription(e.target.value)}
              placeholder="カードの説明を入力（任意）"
              className="w-full h-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-600"
              data-testid="card-description-input"
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              variant="secondary"
              onClick={() => setCreateCardModalOpen(false)}
            >
              キャンセル
            </Button>
            <Button
              onClick={handleCreateCard}
              disabled={!newCardTitle.trim()}
              data-testid="create-card-button"
            >
              作成
            </Button>
          </div>
        </div>
      </Modal>

      {/* カラム作成モーダル */}
      <Modal
        isOpen={ui.isCreateColumnModalOpen}
        onClose={() => setCreateColumnModalOpen(false)}
        title="新しいカラム"
      >
        <div className="space-y-4">
          <Input
            label="カラム名"
            value={newColumnName}
            onChange={(e) => setNewColumnName(e.target.value)}
            placeholder="カラム名を入力"
            data-testid="new-column-name"
          />
          <div className="flex justify-end space-x-2">
            <Button
              variant="secondary"
              onClick={() => setCreateColumnModalOpen(false)}
            >
              キャンセル
            </Button>
            <Button
              onClick={handleCreateColumn}
              disabled={!newColumnName.trim()}
              data-testid="confirm-add-column"
            >
              作成
            </Button>
          </div>
        </div>
      </Modal>

      {/* カード詳細モーダル */}
      <CardDetailModal
        card={ui.selectedCard}
        isOpen={ui.isCardDetailModalOpen}
        onClose={() => setCardDetailModalOpen(false)}
        onUpdate={updateCard}
        onDelete={deleteCard}
        isLoading={ui.isLoading}
      />
    </div>
  );
};
