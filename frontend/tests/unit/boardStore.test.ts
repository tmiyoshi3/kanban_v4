import { renderHook, act } from '@testing-library/react';
import { useBoardStore } from '@/stores/boardStore';
import { Board, Column, Card, Priority } from '@/types';

/**
 * boardStore単体テスト
 * AGENTS.mdルール遵守: 状態管理の品質保証
 */

// fetch のモック
global.fetch = jest.fn();
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

// モックデータ
const mockBoard: Board = {
  id: 'test-board-1',
  name: 'テストボード',
  description: 'テスト説明',
  team_id: 'test-team-1',
  created_at: '2025-09-16T10:00:00Z',
  updated_at: '2025-09-16T12:00:00Z',
};

const mockColumn: Column = {
  id: 'test-column-1',
  name: 'To Do',
  position: 0,
  board_id: 'test-board-1',
  created_at: '2025-09-16T10:00:00Z',
  updated_at: '2025-09-16T12:00:00Z',
};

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

describe('useBoardStore', () => {
  beforeEach(() => {
    // ストアをリセット
    const { result } = renderHook(() => useBoardStore());
    act(() => {
      result.current.setBoards([]);
      result.current.setCurrentBoard(null);
      result.current.setColumns([]);
      result.current.setCards([]);
    });
    
    // fetch モックをリセット
    mockFetch.mockClear();
  });

  describe('初期状態テスト', () => {
    test('初期状態が正しく設定されている', () => {
      const { result } = renderHook(() => useBoardStore());

      expect(result.current.boards).toEqual([]);
      expect(result.current.currentBoard).toBeNull();
      expect(result.current.columns).toEqual([]);
      expect(result.current.cards).toEqual([]);
      expect(result.current.ui.isLoading).toBe(false);
      expect(result.current.ui.error).toBeNull();
      expect(result.current.ui.selectedCard).toBeNull();
      expect(result.current.ui.isCardDetailModalOpen).toBe(false);
    });
  });

  describe('基本セッターテスト', () => {
    test('setBoards が正しく動作する', () => {
      const { result } = renderHook(() => useBoardStore());

      act(() => {
        result.current.setBoards([mockBoard]);
      });

      expect(result.current.boards).toEqual([mockBoard]);
    });

    test('setCurrentBoard が正しく動作する', () => {
      const { result } = renderHook(() => useBoardStore());

      act(() => {
        result.current.setCurrentBoard(mockBoard);
      });

      expect(result.current.currentBoard).toEqual(mockBoard);
    });

    test('setColumns が正しく動作する', () => {
      const { result } = renderHook(() => useBoardStore());

      act(() => {
        result.current.setColumns([mockColumn]);
      });

      expect(result.current.columns).toEqual([mockColumn]);
    });

    test('setCards が正しく動作する', () => {
      const { result } = renderHook(() => useBoardStore());

      act(() => {
        result.current.setCards([mockCard]);
      });

      expect(result.current.cards).toEqual([mockCard]);
    });
  });

  describe('UI状態管理テスト', () => {
    test('setSelectedCard が正しく動作する', () => {
      const { result } = renderHook(() => useBoardStore());

      act(() => {
        result.current.setSelectedCard(mockCard);
      });

      expect(result.current.ui.selectedCard).toEqual(mockCard);
    });

    test('setCardDetailModalOpen が正しく動作する', () => {
      const { result } = renderHook(() => useBoardStore());

      act(() => {
        result.current.setCardDetailModalOpen(true);
      });

      expect(result.current.ui.isCardDetailModalOpen).toBe(true);

      act(() => {
        result.current.setCardDetailModalOpen(false);
      });

      expect(result.current.ui.isCardDetailModalOpen).toBe(false);
    });

    test('setLoading が正しく動作する', () => {
      const { result } = renderHook(() => useBoardStore());

      act(() => {
        result.current.setLoading(true);
      });

      expect(result.current.ui.isLoading).toBe(true);
    });

    test('setError が正しく動作する', () => {
      const { result } = renderHook(() => useBoardStore());

      act(() => {
        result.current.setError('テストエラー');
      });

      expect(result.current.ui.error).toBe('テストエラー');
    });
  });

  describe('API呼び出しテスト', () => {
    describe('createBoard', () => {
      test('成功時に正しくAPIを呼び出す', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => mockBoard,
        } as Response);

        const { result } = renderHook(() => useBoardStore());

        await act(async () => {
          await result.current.createBoard({
            name: 'テストボード',
            description: 'テスト説明',
            teamId: 'test-team-1',
          });
        });

        expect(mockFetch).toHaveBeenCalledWith('http://localhost:8081/api/boards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'テストボード',
            description: 'テスト説明',
            teamId: 'test-team-1',
          }),
        });
      });

      test('失敗時にエラーが設定される', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          statusText: 'Bad Request',
        } as Response);

        const { result } = renderHook(() => useBoardStore());

        await act(async () => {
          await result.current.createBoard({
            name: 'テストボード',
            teamId: 'test-team-1',
          });
        });

        expect(result.current.ui.error).toBe('Failed to create board: Bad Request');
      });
    });

    describe('updateCard', () => {
      test('成功時に正しくAPIを呼び出す', async () => {
        const updatedCard = { ...mockCard, title: '更新されたタイトル' };
        
        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => updatedCard,
        } as Response);

        const { result } = renderHook(() => useBoardStore());

        // 初期カードを設定
        act(() => {
          result.current.setCards([mockCard]);
        });

        await act(async () => {
          await result.current.updateCard('test-card-1', {
            title: '更新されたタイトル',
          });
        });

        expect(mockFetch).toHaveBeenCalledWith('http://localhost:8081/api/cards/test-card-1', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: '更新されたタイトル',
          }),
        });

        // カードが更新されている
        expect(result.current.cards[0].title).toBe('更新されたタイトル');
      });
    });

    describe('deleteCard', () => {
      test('成功時にカードが削除される', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: true,
        } as Response);

        const { result } = renderHook(() => useBoardStore());

        // 初期カードを設定
        act(() => {
          result.current.setCards([mockCard]);
        });

        await act(async () => {
          await result.current.deleteCard('test-card-1');
        });

        expect(mockFetch).toHaveBeenCalledWith('http://localhost:8081/api/cards/test-card-1', {
          method: 'DELETE',
        });

        // カードが削除されている
        expect(result.current.cards).toEqual([]);
      });
    });

    describe('moveCard', () => {
      test('成功時に正しくAPIを呼び出す', async () => {
        const movedCard = { ...mockCard, column_id: 'new-column', position: 1 };
        
        // moveCard API のレスポンス
        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => movedCard,
        } as Response);

        // カード再読み込み API のレスポンス
        mockFetch.mockResolvedValueOnce({
          ok: true,
          json: async () => [movedCard],
        } as Response);

        const { result } = renderHook(() => useBoardStore());

        // 初期状態を設定
        act(() => {
          result.current.setCurrentBoard(mockBoard);
          result.current.setCards([mockCard]);
        });

        await act(async () => {
          await result.current.moveCard('test-card-1', 'new-column', 1);
        });

        expect(mockFetch).toHaveBeenCalledWith('http://localhost:8081/api/cards/test-card-1/move', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            column_id: 'new-column',
            position: 1,
          }),
        });
      });
    });
  });

  describe('エラーハンドリングテスト', () => {
    test('ネットワークエラー時に適切にエラーが設定される', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network Error'));

      const { result } = renderHook(() => useBoardStore());

      await act(async () => {
        await result.current.createBoard({
          name: 'テストボード',
          teamId: 'test-team-1',
        });
      });

      expect(result.current.ui.error).toBe('Network Error');
    });

    test('不明なエラー時に適切にエラーが設定される', async () => {
      mockFetch.mockRejectedValueOnce('Unknown error');

      const { result } = renderHook(() => useBoardStore());

      await act(async () => {
        await result.current.createBoard({
          name: 'テストボード',
          teamId: 'test-team-1',
        });
      });

      expect(result.current.ui.error).toBe('Unknown error');
    });
  });

  describe('ローディング状態テスト', () => {
    test('API呼び出し中はローディング状態になる', async () => {
      let resolvePromise: (value: any) => void;
      const promise = new Promise((resolve) => {
        resolvePromise = resolve;
      });

      mockFetch.mockReturnValueOnce(promise as Promise<Response>);

      const { result } = renderHook(() => useBoardStore());

      // API呼び出し開始
      act(() => {
        result.current.createBoard({
          name: 'テストボード',
          teamId: 'test-team-1',
        });
      });

      // ローディング状態になっている
      expect(result.current.ui.isLoading).toBe(true);

      // API呼び出し完了
      await act(async () => {
        resolvePromise!({
          ok: true,
          json: async () => mockBoard,
        });
      });

      // ローディング状態が解除されている
      expect(result.current.ui.isLoading).toBe(false);
    });
  });
});


