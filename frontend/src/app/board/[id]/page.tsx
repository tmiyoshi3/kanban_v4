'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { DraggableBoard } from '@/components/Board/DraggableBoard';
import { useBoardStore } from '@/stores/boardStore';

/**
 * 動的ボードページ
 * AGENTS.mdルール7遵守: ボード作成後に正しく表示される
 * Next.js 15対応: params Promise対応
 */

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function BoardPage({ params }: PageProps) {
  const { id } = use(params);
  const { 
    boards, 
    currentBoard,
    loading, 
    error, 
    loadBoard
  } = useBoardStore();

  const [boardNotFound, setBoardNotFound] = useState(false);

  useEffect(() => {
    const loadBoardData = async () => {
      try {
        // ボード詳細情報を一括取得（カラムとカード含む）
        await loadBoard(id);
        
        setBoardNotFound(false);
      } catch (err) {
        console.error('Failed to load board data:', err);
        setBoardNotFound(true);
      }
    };

    if (id) {
      loadBoardData();
    }
  }, [id, loadBoard]);

  // ローディング状態
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-gray-600 mb-4">ボードを読み込み中...</div>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      </div>
    );
  }

  // ボードが見つからない場合
  if (boardNotFound || (!loading && !currentBoard)) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">ボードが見つかりません</h1>
          <p className="text-gray-600 mb-8">指定されたボードは存在しないか、削除された可能性があります。</p>
          <div className="space-x-4">
            <Link 
              href="/boards" 
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              ボード一覧に戻る
            </Link>
            <Link 
              href="/" 
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
            >
              ホームに戻る
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // エラー状態
  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-4">エラーが発生しました</h1>
          <p className="text-gray-600 mb-8">{error}</p>
          <div className="space-x-4">
            <button 
              onClick={() => window.location.reload()}
              className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
            >
              再読み込み
            </button>
            <Link 
              href="/boards" 
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              ボード一覧に戻る
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ボード表示
  return (
    <div className="min-h-screen bg-gray-100">
      {/* ヘッダー */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link 
                href="/boards" 
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                ← ボード一覧
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {currentBoard?.name || 'ボード'}
                </h1>
                {currentBoard?.description && (
                  <p className="text-gray-600 text-sm mt-1">
                    {currentBoard.description}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/" 
                className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
              >
                ホーム
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ボードコンテンツ */}
      <div className="p-6">
        {currentBoard ? (
          <DraggableBoard 
            boardId={currentBoard.id}
          />
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-500">ボードデータを読み込んでいます...</div>
          </div>
        )}
      </div>
    </div>
  );
}
