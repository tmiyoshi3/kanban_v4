import React, { useEffect, useState } from 'react';
import { Plus, Settings } from 'lucide-react';
import { useBoardStore } from '@/stores/boardStore';
import { Column } from '@/components/Column/Column';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Card as CardType } from '@/types';

/**
 * ボードコンポーネント
 * AGENTS.mdルール遵守: Phase 2 UI実装
 */

interface BoardProps {
  boardId: string;
}

export const Board: React.FC<BoardProps> = ({ boardId }) => {
  const {
    currentBoard,
    columns,
    cards,
    ui,
    loadBoard,
    createColumn,
    updateColumn,
    deleteColumn,
    createCard,
    setSelectedCard,
    setCardModalOpen,
    setCreateCardModalOpen,
    setCreateColumnModalOpen,
  } = useBoardStore();

  const [selectedColumnId, setSelectedColumnId] = useState<string>('');
  const [newColumnName, setNewColumnName] = useState('');
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardDescription, setNewCardDescription] = useState('');

  // ボード読み込み
  useEffect(() => {
    if (boardId) {
      loadBoard(boardId);
    }
  }, [boardId, loadBoard]);

  // カラムごとのカード取得
  const getCardsByColumn = (columnId: string) => {
    return cards
      .filter((card) => card.column_id === columnId)
      .sort((a, b) => a.position - b.position);
  };

  // カードクリックハンドラー
  const handleCardClick = (card: CardType) => {
    setSelectedCard(card);
    setCardModalOpen(true);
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

  return (
    <div className="h-full flex flex-col">
      {/* ボードヘッダー */}
      <div className="flex items-center justify-between p-6 border-b bg-white">
        <div>
          <h1
            className="text-2xl font-bold text-gray-900"
            data-testid="board-title"
          >
            {currentBoard.name}
          </h1>
          {currentBoard.description && (
            <p className="text-gray-600 mt-1">{currentBoard.description}</p>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="secondary"
            onClick={() => setCreateColumnModalOpen(true)}
            data-testid="add-column-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            カラム追加
          </Button>
          <Button variant="ghost">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* エラー表示 */}
      {ui.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 mx-6 mt-4 rounded">
          {ui.error}
        </div>
      )}

      {/* ボードコンテンツ */}
      <div className="flex-1 overflow-x-auto">
        <div className="flex space-x-6 p-6 min-w-max">
          {columns
            .sort((a, b) => a.position - b.position)
            .map((column) => (
              <Column
                key={column.id}
                column={column}
                cards={getCardsByColumn(column.id)}
                onCardClick={handleCardClick}
                onAddCard={() => handleAddCard(column.id)}
                onEditColumn={(name) => handleEditColumn(column.id, name)}
                onDeleteColumn={() => handleDeleteColumn(column.id)}
              />
            ))}
        </div>
      </div>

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
    </div>
  );
};


