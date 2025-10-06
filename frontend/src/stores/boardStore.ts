import { create } from 'zustand';
import { Board, Column, Card, CreateBoardRequest, UpdateBoardRequest, UIState } from '@/types';

/**
 * ボード状態管理ストア
 * AGENTS.mdルール遵守: Phase 2状態管理実装
 */

interface BoardStore {
  // 状態
  boards: Board[];
  currentBoard: Board | null;
  columns: Column[];
  cards: Card[];
  ui: UIState;

  // アクション
  setBoards: (boards: Board[]) => void;
  setCurrentBoard: (board: Board | null) => void;
  setColumns: (columns: Column[]) => void;
  setCards: (cards: Card[]) => void;
  
  // ボード操作
  createBoard: (request: CreateBoardRequest) => Promise<void>;
  updateBoard: (id: string, request: UpdateBoardRequest) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
  loadBoard: (id: string) => Promise<void>;
  loadBoardsByTeam: (teamId: string) => Promise<void>;
  fetchBoard: (id: string) => Promise<void>;
  fetchColumns: (boardId: string) => Promise<void>;
  fetchCards: (boardId: string) => Promise<void>;
  loading: boolean;
  error: string | null;

  // カラム操作
  createColumn: (name: string, position?: number) => Promise<void>;
  updateColumn: (id: string, name: string, position?: number) => Promise<void>;
  deleteColumn: (id: string) => Promise<void>;
  moveColumn: (columnId: string, newPosition: number) => Promise<void>;

  // カード操作
  createCard: (columnId: string, title: string, description?: string) => Promise<void>;
  updateCard: (id: string, updates: Partial<Card>) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  moveCard: (cardId: string, targetColumnId: string, targetPosition: number) => Promise<void>;

  // UI操作
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedCard: (card: Card | null) => void;
  setCardModalOpen: (open: boolean) => void;
  setCardDetailModalOpen: (open: boolean) => void;
  setCreateCardModalOpen: (open: boolean) => void;
  setCreateColumnModalOpen: (open: boolean) => void;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';

export const useBoardStore = create<BoardStore>((set, get) => ({
  // 初期状態
  boards: [],
  currentBoard: null,
  columns: [],
  cards: [],
  loading: false,
  error: null,
  ui: {
    isLoading: false,
    error: null,
    selectedCard: null,
    isCardModalOpen: false,
    isCardDetailModalOpen: false,
    isCreateCardModalOpen: false,
    isCreateColumnModalOpen: false,
  },

  // 基本セッター
  setBoards: (boards) => set({ boards }),
  setCurrentBoard: (currentBoard) => set({ currentBoard }),
  setColumns: (columns) => set({ columns }),
  setCards: (cards) => set({ cards }),

  // ボード操作
  createBoard: async (request) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/boards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Failed to create board: ${response.statusText}`);
      }

      const board = await response.json();
      set((state) => ({ boards: [...state.boards, board] }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  updateBoard: async (id, request) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/boards/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Failed to update board: ${response.statusText}`);
      }

      const updatedBoard = await response.json();
      set((state) => ({
        boards: state.boards.map((b) => (b.id === id ? updatedBoard : b)),
        currentBoard: state.currentBoard?.id === id ? updatedBoard : state.currentBoard,
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  deleteBoard: async (id) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/boards/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete board: ${response.statusText}`);
      }

      set((state) => ({
        boards: state.boards.filter((b) => b.id !== id),
        currentBoard: state.currentBoard?.id === id ? null : state.currentBoard,
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  loadBoard: async (id) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/boards/${id}`);
      
      if (!response.ok) {
        throw new Error(`Failed to load board: ${response.statusText}`);
      }

      const board = await response.json();
      
      // ボードデータからカラムとカードを抽出
      const columns = board.columns || [];
      const cards = columns.flatMap((col: Column) => col.cards || []);

      set({
        currentBoard: board,
        columns,
        cards,
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  loadBoardsByTeam: async (teamId) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    console.log(`🔍 Loading boards for team: ${teamId}`);
    console.log(`🌐 API URL: ${API_BASE_URL}/api/boards/team/${teamId}`);

    try {
      const response = await fetch(`${API_BASE_URL}/api/boards/team/${teamId}`);
      
      console.log(`📡 Response status: ${response.status}`);
      console.log(`📡 Response ok: ${response.ok}`);
      
      if (!response.ok) {
        throw new Error(`Failed to load boards: ${response.statusText}`);
      }

      const boards = await response.json();
      console.log(`📋 Loaded ${boards.length} boards:`, boards);
      set({ boards });
    } catch (error) {
      console.error('❌ Error loading boards:', error);
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  fetchBoard: async (id) => {
    set({ loading: true, error: null });

    try {
      const response = await fetch(`${API_BASE_URL}/api/boards/${id}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch board: ${response.statusText}`);
      }

      const board = await response.json();
      set((state) => ({
        boards: state.boards.some(b => b.id === id) 
          ? state.boards.map(b => b.id === id ? board : b)
          : [...state.boards, board],
        currentBoard: board,
        loading: false
      }));
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Unknown error',
        loading: false 
      });
    }
  },

  fetchColumns: async (boardId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/columns/board/${boardId}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch columns: ${response.statusText}`);
      }

      const columns = await response.json();
      set({ columns });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  },

  fetchCards: async (boardId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/cards/board/${boardId}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch cards: ${response.statusText}`);
      }

      const cards = await response.json();
      set({ cards });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  },

  // カラム操作
  createColumn: async (name, position) => {
    const { currentBoard, setLoading, setError } = get();
    if (!currentBoard) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/columns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          position,
          boardId: currentBoard.id,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create column: ${response.statusText}`);
      }

      const column = await response.json();
      set((state) => ({ columns: [...state.columns, column] }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  updateColumn: async (id, name, position) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/columns/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, position }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update column: ${response.statusText}`);
      }

      const updatedColumn = await response.json();
      set((state) => ({
        columns: state.columns.map((c) => (c.id === id ? updatedColumn : c)),
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  deleteColumn: async (id) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/columns/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete column: ${response.statusText}`);
      }

      set((state) => ({
        columns: state.columns.filter((c) => c.id !== id),
        cards: state.cards.filter((card) => card.column_id !== id),
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  moveColumn: async (columnId, newPosition) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/columns/${columnId}/position`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ position: newPosition }),
      });

      if (!response.ok) {
        throw new Error(`Failed to move column: ${response.statusText}`);
      }

      // カラム移動後、全カラムを再読み込みして位置を同期
      const { currentBoard } = get();
      if (currentBoard) {
        const columnsResponse = await fetch(`${API_BASE_URL}/api/columns/board/${currentBoard.id}`);
        if (columnsResponse.ok) {
          const allColumns = await columnsResponse.json();
          set({ columns: allColumns });
        }
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  // カード操作
  createCard: async (columnId, title, description) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          columnId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create card: ${response.statusText}`);
      }

      const card = await response.json();
      set((state) => ({ cards: [...state.cards, card] }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  updateCard: async (id, updates) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/cards/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error(`Failed to update card: ${response.statusText}`);
      }

      const updatedCard = await response.json();
      set((state) => ({
        cards: state.cards.map((c) => (c.id === id ? updatedCard : c)),
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  deleteCard: async (id) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/cards/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete card: ${response.statusText}`);
      }

      set((state) => ({
        cards: state.cards.filter((c) => c.id !== id),
      }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  moveCard: async (cardId, targetColumnId, targetPosition) => {
    const { setLoading, setError } = get();
    setLoading(true);
    setError(null);

    // デバッグログ
    console.log('moveCard called with:', { cardId, targetColumnId, targetPosition });
    const requestBody = {
      column_id: targetColumnId,
      position: targetPosition,
    };
    console.log('Request body:', requestBody);

    try {
      const response = await fetch(`${API_BASE_URL}/api/cards/${cardId}/move`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Failed to move card: ${response.statusText}`);
      }

      const updatedCard = await response.json();
      
      // カード移動後、全カードを再読み込みして位置を同期
      const { currentBoard } = get();
      if (currentBoard) {
        const cardsResponse = await fetch(`${API_BASE_URL}/api/cards/board/${currentBoard.id}`);
        if (cardsResponse.ok) {
          const allCards = await cardsResponse.json();
          set({ cards: allCards });
        }
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  },

  // UI操作
  setLoading: (isLoading) => set((state) => ({ ui: { ...state.ui, isLoading } })),
  setError: (error) => set((state) => ({ ui: { ...state.ui, error } })),
  setSelectedCard: (selectedCard) => set((state) => ({ ui: { ...state.ui, selectedCard } })),
  setCardModalOpen: (isCardModalOpen) => set((state) => ({ ui: { ...state.ui, isCardModalOpen } })),
  setCardDetailModalOpen: (isCardDetailModalOpen) => set((state) => ({ ui: { ...state.ui, isCardDetailModalOpen } })),
  setCreateCardModalOpen: (isCreateCardModalOpen) => set((state) => ({ ui: { ...state.ui, isCreateCardModalOpen } })),
  setCreateColumnModalOpen: (isCreateColumnModalOpen) => set((state) => ({ ui: { ...state.ui, isCreateColumnModalOpen } })),
}));
