import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, Priority, UpdateCardRequest } from '@/types';
import { Calendar, User, AlertCircle, Edit2, Trash2, Save, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * カード詳細モーダルコンポーネント
 * AGENTS.mdルール遵守: ユーザーがUI上で結果を得られる機能実装
 */

interface CardDetailModalProps {
  card: Card | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, updates: UpdateCardRequest) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isLoading?: boolean;
}

const priorityColors = {
  HIGH: 'border-red-500 bg-red-100 text-red-800',
  MEDIUM: 'border-yellow-500 bg-yellow-100 text-yellow-800',
  LOW: 'border-green-500 bg-green-100 text-green-800',
};

const priorityLabels = {
  HIGH: '高',
  MEDIUM: '中',
  LOW: '低',
};

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  card,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
  isLoading = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // 編集用の状態
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('MEDIUM');
  const [editDueDate, setEditDueDate] = useState('');
  const [editAssigneeName, setEditAssigneeName] = useState('');

  // カードが変更されたら編集フォームを初期化
  useEffect(() => {
    if (card) {
      setEditTitle(card.title);
      setEditDescription(card.description || '');
      setEditPriority(card.priority);
      setEditDueDate(card.due_date || '');
      setEditAssigneeName(card.assignee_name || '');
    }
  }, [card]);

  // モーダルが閉じられたら編集モードをリセット
  useEffect(() => {
    if (!isOpen) {
      setIsEditing(false);
      setShowDeleteConfirm(false);
    }
  }, [isOpen]);

  if (!card) return null;

  const handleSave = async () => {
    if (!editTitle.trim()) return;

    const updates: UpdateCardRequest = {
      title: editTitle.trim(),
      description: editDescription.trim() || undefined,
      priority: editPriority,
      due_date: editDueDate || undefined,
      // TODO: 担当者機能は将来実装
      assigneeId: undefined,
    };

    await onUpdate(card.id, updates);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    await onDelete(card.id);
    setShowDeleteConfirm(false);
    onClose();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP');
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'カード編集' : 'カード詳細'}
      className="max-w-2xl"
    >
      <div className="space-y-6 bg-white/30 backdrop-blur-sm rounded-lg p-4 border border-white/30">
        {/* タイトル */}
        <div>
          <label className="block text-sm font-medium text-gray-800 mb-2">
            タイトル
          </label>
          {isEditing ? (
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="カードのタイトル"
              className="text-lg font-semibold bg-white/70 backdrop-blur-sm border-white/40"
              data-testid="edit-card-title"
            />
          ) : (
            <h2 className="text-xl font-bold text-gray-900 drop-shadow-sm" data-testid="card-detail-title">
              {card.title}
            </h2>
          )}
        </div>

        {/* 説明 */}
        <div>
          <label className="block text-sm font-medium text-gray-800 mb-2">
            説明
          </label>
          {isEditing ? (
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="カードの説明"
              className="w-full h-24 px-3 py-2 border border-white/40 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-600 bg-white/70 backdrop-blur-sm"
              data-testid="edit-card-description"
            />
          ) : (
            <p className="text-gray-900 whitespace-pre-wrap drop-shadow-sm" data-testid="card-detail-description">
              {card.description || '説明なし'}
            </p>
          )}
        </div>

        {/* メタ情報 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 優先度 */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              優先度
            </label>
            {isEditing ? (
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 border border-white/40 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white/70 backdrop-blur-sm"
                data-testid="edit-card-priority"
              >
                <option value="HIGH">高</option>
                <option value="MEDIUM">中</option>
                <option value="LOW">低</option>
              </select>
            ) : (
              <div className={cn(
                'inline-flex items-center space-x-2 px-3 py-1 rounded-full border backdrop-blur-sm',
                priorityColors[card.priority]
              )}>
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {priorityLabels[card.priority]}
                </span>
              </div>
            )}
          </div>

          {/* 期限 */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              期限
            </label>
            {isEditing ? (
              <Input
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="bg-white/70 backdrop-blur-sm border-white/40"
                data-testid="edit-card-due-date"
              />
            ) : (
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-600" />
                {card.due_date ? (
                  <span className={cn(
                    'text-sm drop-shadow-sm',
                    isOverdue(card.due_date) ? 'text-red-700 font-medium' : 'text-gray-900'
                  )}>
                    {formatDate(card.due_date)}
                    {isOverdue(card.due_date) && ' (期限切れ)'}
                  </span>
                ) : (
                  <span className="text-sm text-gray-800 drop-shadow-sm">期限なし</span>
                )}
              </div>
            )}
          </div>

          {/* 担当者 */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              担当者
            </label>
            {isEditing ? (
              <Input
                value={editAssigneeName}
                onChange={(e) => setEditAssigneeName(e.target.value)}
                placeholder="担当者名"
                disabled
                className="bg-gray-200/70 backdrop-blur-sm border-white/40"
                title="担当者機能は将来実装予定です"
              />
            ) : (
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-900 drop-shadow-sm">
                  {card.assignee_name || '未割り当て'}
                </span>
              </div>
            )}
          </div>

          {/* 作成者・作成日 */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              作成情報
            </label>
            <div className="text-sm text-gray-800 drop-shadow-sm">
              <div>作成者: {card.created_by_name}</div>
              <div>作成日: {formatDate(card.created_at)}</div>
              <div>更新日: {formatDate(card.updated_at)}</div>
            </div>
          </div>
        </div>

        {/* アクションボタン */}
        <div className="flex justify-between items-center pt-4 border-t border-white/30">
          {isEditing ? (
            /* 編集モード */
            <div className="flex space-x-2">
              <Button
                onClick={handleSave}
                disabled={!editTitle.trim() || isLoading}
                className="bg-blue-500/80 hover:bg-blue-700/80 backdrop-blur-sm border border-blue-300/30"
                data-testid="save-card-button"
              >
                <Save className="w-4 h-4 mr-2" />
                {isLoading ? '保存中...' : '保存'}
              </Button>
              <Button
                variant="secondary"
                onClick={() => setIsEditing(false)}
                disabled={isLoading}
                className="bg-white/50 hover:bg-white/70 backdrop-blur-sm border border-white/40"
              >
                <X className="w-4 h-4 mr-2" />
                キャンセル
              </Button>
            </div>
          ) : (
            /* 表示モード */
            <div className="flex space-x-2">
              <Button
                onClick={() => setIsEditing(true)}
                className="bg-green-500/80 hover:bg-green-700/80 backdrop-blur-sm border border-green-300/30"
                data-testid="edit-card-button"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                編集
              </Button>
              <Button
                variant="secondary"
                onClick={() => setShowDeleteConfirm(true)}
                className="text-red-700 hover:bg-red-100/70 bg-white/50 backdrop-blur-sm border border-white/40"
                data-testid="delete-card-button"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                削除
              </Button>
            </div>
          )}

          <Button 
            variant="secondary" 
            onClick={onClose}
            className="bg-white/50 hover:bg-white/70 backdrop-blur-sm border border-white/40"
          >
            閉じる
          </Button>
        </div>

        {/* 削除確認ダイアログ */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white/90 backdrop-blur-md border border-white/30 rounded-xl p-6 max-w-md mx-4 shadow-2xl">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 drop-shadow-sm">
                カードを削除しますか？
              </h3>
              <p className="text-gray-800 mb-6 drop-shadow-sm">
                「{card.title}」を削除します。この操作は取り消せません。
              </p>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="secondary"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isLoading}
                  className="bg-white/50 hover:bg-white/70 backdrop-blur-sm border border-white/40"
                >
                  キャンセル
                </Button>
                <Button
                  onClick={handleDelete}
                  disabled={isLoading}
                  className="bg-red-500/80 hover:bg-red-700/80 backdrop-blur-sm border border-red-300/30"
                  data-testid="confirm-delete-card-button"
                >
                  {isLoading ? '削除中...' : '削除'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
