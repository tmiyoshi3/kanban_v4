import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CardDetailModal } from '@/components/Card/CardDetailModal';
import { Card, Priority } from '@/types';

/**
 * CardDetailModal単体テスト
 * AGENTS.mdルール遵守: 品質保証のための単体テスト実装
 */

// モックカードデータ
const mockCard: Card = {
  id: 'test-card-1',
  title: 'テストカード',
  description: 'テスト説明',
  position: 0,
  priority: 'MEDIUM' as Priority,
  due_date: '2025-12-31',
  column_id: 'test-column-1',
  assignee_id: 'test-user-1',
  assignee_name: 'テストユーザー',
  created_by_id: 'test-creator-1',
  created_by_name: 'テスト作成者',
  created_at: '2025-09-16T10:00:00Z',
  updated_at: '2025-09-16T12:00:00Z',
};

// モック関数
const mockOnClose = jest.fn();
const mockOnUpdate = jest.fn();
const mockOnDelete = jest.fn();

describe('CardDetailModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('基本表示テスト', () => {
    test('カード情報が正しく表示される', () => {
      render(
        <CardDetailModal
          card={mockCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      // タイトル表示確認
      expect(screen.getByTestId('card-detail-title')).toHaveTextContent('テストカード');
      
      // 説明表示確認
      expect(screen.getByTestId('card-detail-description')).toHaveTextContent('テスト説明');
      
      // 優先度表示確認
      expect(screen.getByText('中')).toBeInTheDocument();
      
      // 期限表示確認
      expect(screen.getByText('2025/12/31')).toBeInTheDocument();
      
      // 担当者表示確認
      expect(screen.getByText('テストユーザー')).toBeInTheDocument();
      
      // 作成者情報確認
      expect(screen.getByText('作成者: テスト作成者')).toBeInTheDocument();
    });

    test('モーダルが閉じている時は表示されない', () => {
      render(
        <CardDetailModal
          card={mockCard}
          isOpen={false}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.queryByText('カード詳細')).not.toBeInTheDocument();
    });

    test('カードがnullの時は表示されない', () => {
      render(
        <CardDetailModal
          card={null}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.queryByText('カード詳細')).not.toBeInTheDocument();
    });
  });

  describe('編集機能テスト', () => {
    test('編集ボタンクリックで編集モードになる', () => {
      render(
        <CardDetailModal
          card={mockCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      // 編集ボタンをクリック
      fireEvent.click(screen.getByTestId('edit-card-button'));

      // モーダルタイトルが変更される
      expect(screen.getByText('カード編集')).toBeInTheDocument();
      
      // 編集フォームが表示される
      expect(screen.getByTestId('edit-card-title')).toBeInTheDocument();
      expect(screen.getByTestId('edit-card-description')).toBeInTheDocument();
      expect(screen.getByTestId('edit-card-priority')).toBeInTheDocument();
      
      // 保存ボタンが表示される
      expect(screen.getByTestId('save-card-button')).toBeInTheDocument();
    });

    test('編集フォームに既存の値が設定される', () => {
      render(
        <CardDetailModal
          card={mockCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      fireEvent.click(screen.getByTestId('edit-card-button'));

      // 既存の値が設定されている
      expect(screen.getByTestId('edit-card-title')).toHaveValue('テストカード');
      expect(screen.getByTestId('edit-card-description')).toHaveValue('テスト説明');
      expect(screen.getByTestId('edit-card-priority')).toHaveValue('MEDIUM');
    });

    test('保存ボタンクリックでonUpdateが呼ばれる', async () => {
      mockOnUpdate.mockResolvedValue(undefined);

      render(
        <CardDetailModal
          card={mockCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      // 編集モードに切り替え
      fireEvent.click(screen.getByTestId('edit-card-button'));

      // タイトルを変更
      fireEvent.change(screen.getByTestId('edit-card-title'), {
        target: { value: '更新されたタイトル' }
      });

      // 保存ボタンをクリック
      fireEvent.click(screen.getByTestId('save-card-button'));

      // onUpdateが正しい引数で呼ばれる
      await waitFor(() => {
        expect(mockOnUpdate).toHaveBeenCalledWith('test-card-1', {
          title: '更新されたタイトル',
          description: 'テスト説明',
          priority: 'MEDIUM',
          due_date: '2025-12-31',
          assigneeId: undefined,
        });
      });
    });

    test('空のタイトルでは保存ボタンが無効化される', () => {
      render(
        <CardDetailModal
          card={mockCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      fireEvent.click(screen.getByTestId('edit-card-button'));

      // タイトルを空にする
      fireEvent.change(screen.getByTestId('edit-card-title'), {
        target: { value: '' }
      });

      // 保存ボタンが無効化される
      expect(screen.getByTestId('save-card-button')).toBeDisabled();
    });
  });

  describe('削除機能テスト', () => {
    test('削除ボタンクリックで確認ダイアログが表示される', () => {
      render(
        <CardDetailModal
          card={mockCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      // 削除ボタンをクリック
      fireEvent.click(screen.getByTestId('delete-card-button'));

      // 確認ダイアログが表示される
      expect(screen.getByText('カードを削除しますか？')).toBeInTheDocument();
      expect(screen.getByText(/「テストカード」を削除します/)).toBeInTheDocument();
      expect(screen.getByTestId('confirm-delete-card-button')).toBeInTheDocument();
    });

    test('削除確認でonDeleteが呼ばれる', async () => {
      mockOnDelete.mockResolvedValue(undefined);

      render(
        <CardDetailModal
          card={mockCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      // 削除ボタンをクリック
      fireEvent.click(screen.getByTestId('delete-card-button'));

      // 削除確認ボタンをクリック
      fireEvent.click(screen.getByTestId('confirm-delete-card-button'));

      // onDeleteが呼ばれる
      await waitFor(() => {
        expect(mockOnDelete).toHaveBeenCalledWith('test-card-1');
      });

      // onCloseも呼ばれる
      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });
  });

  describe('優先度表示テスト', () => {
    test.each([
      ['HIGH', '高', 'text-red-800'],
      ['MEDIUM', '中', 'text-yellow-800'],
      ['LOW', '低', 'text-green-800'],
    ])('優先度%sが正しく表示される', (priority, label, colorClass) => {
      const cardWithPriority = { ...mockCard, priority: priority as Priority };

      render(
        <CardDetailModal
          card={cardWithPriority}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      const priorityElement = screen.getByText(label);
      expect(priorityElement).toBeInTheDocument();
      expect(priorityElement.parentElement).toHaveClass(colorClass);
    });
  });

  describe('期限表示テスト', () => {
    test('期限切れの場合は赤色で表示される', () => {
      const overdueCard = { 
        ...mockCard, 
        due_date: '2020-01-01' // 過去の日付
      };

      render(
        <CardDetailModal
          card={overdueCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByText(/期限切れ/)).toBeInTheDocument();
    });

    test('期限なしの場合は適切に表示される', () => {
      const noDateCard = { ...mockCard, due_date: undefined };

      render(
        <CardDetailModal
          card={noDateCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByText('期限なし')).toBeInTheDocument();
    });
  });

  describe('ローディング状態テスト', () => {
    test('ローディング中は保存ボタンが無効化される', () => {
      render(
        <CardDetailModal
          card={mockCard}
          isOpen={true}
          onClose={mockOnClose}
          onUpdate={mockOnUpdate}
          onDelete={mockOnDelete}
          isLoading={true}
        />
      );

      fireEvent.click(screen.getByTestId('edit-card-button'));

      expect(screen.getByTestId('save-card-button')).toBeDisabled();
      expect(screen.getByText('保存中...')).toBeInTheDocument();
    });
  });
});
