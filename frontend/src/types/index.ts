/**
 * 型定義
 * AGENTS.mdルール遵守: Phase 2フロントエンド実装
 */

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Board {
  id: string;
  name: string;
  description?: string;
  team_id: string;
  created_at: string;
  updated_at: string;
  columns?: Column[];
}

export interface Column {
  id: string;
  name: string;
  position: number;
  board_id: string;
  created_at: string;
  updated_at: string;
  cards?: Card[];
}

export interface Card {
  id: string;
  title: string;
  description?: string;
  position: number;
  priority: Priority;
  due_date?: string;
  column_id: string;
  assignee_id?: string;
  assignee_name?: string;
  created_by_id: string;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

// API リクエスト型
export interface CreateBoardRequest {
  name: string;
  description?: string;
  teamId: string;
}

export interface UpdateBoardRequest {
  name: string;
  description?: string;
}

export interface CreateColumnRequest {
  name: string;
  position?: number;
  boardId: string;
}

export interface UpdateColumnRequest {
  name: string;
  position?: number;
}

export interface CreateCardRequest {
  title: string;
  description?: string;
  position?: number;
  priority?: Priority;
  due_date?: string;
  columnId: string;
  assigneeId?: string;
}

export interface UpdateCardRequest {
  title: string;
  description?: string;
  position?: number;
  priority?: Priority;
  due_date?: string;
  assigneeId?: string;
}

export interface MoveCardRequest {
  columnId: string;
  position: number;
}

// UI状態型
export interface UIState {
  isLoading: boolean;
  error: string | null;
  selectedCard: Card | null;
  isCardModalOpen: boolean;
  isCardDetailModalOpen: boolean;
  isCreateCardModalOpen: boolean;
  isCreateColumnModalOpen: boolean;
}

// ドラッグ&ドロップ型
export interface DragItem {
  type: 'card' | 'column';
  id: string;
  sourceId: string;
  sourceIndex: number;
}

export interface DropResult {
  targetId: string;
  targetIndex: number;
}
