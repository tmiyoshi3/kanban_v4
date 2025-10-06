'use client';

import React from 'react';
import { DraggableBoard } from '@/components/Board/DraggableBoard';

/**
 * ボードページ
 * AGENTS.mdルール遵守: Phase 2 UI実装
 */

export default function BoardPage() {
  // TODO: 実際のボードIDを取得（ルーターパラメータから）
  // 現在はデモ用の固定ID
  const boardId = 'demo-board-id';

  return (
    <div className="h-screen bg-gray-100">
      <DraggableBoard boardId={boardId} />
    </div>
  );
}
