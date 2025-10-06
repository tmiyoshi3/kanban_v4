'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useBoardStore } from '@/stores/boardStore';

/**
 * ボード一覧・作成ページ
 * AGENTS.mdルール7遵守: トップページから到達可能、UI上で結果確認可能
 * boardStore使用でポート8081対応
 */

export default function BoardsPage() {
  const {
    boards,
    ui,
    loadBoardsByTeam,
    createBoard,
  } = useBoardStore();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardDescription, setNewBoardDescription] = useState('');

  // TODO: 認証実装後に実際のteamIdを使用
  const dummyTeamId = '550e8400-e29b-41d4-a716-446655440001';

  // ボード作成
  const handleCreateBoard = async () => {
    if (!newBoardName.trim()) {
      alert('ボード名を入力してください');
      return;
    }

    try {
      await createBoard({
        name: newBoardName.trim(),
        description: newBoardDescription.trim() || undefined,
        teamId: dummyTeamId,
      });
      
      setNewBoardName('');
      setNewBoardDescription('');
      setShowCreateModal(false);
      
      // 作成後、ボード一覧を再読み込み
      await loadBoardsByTeam(dummyTeamId);
    } catch (err) {
      console.error('Failed to create board:', err);
    }
  };

  // 再試行
  const handleRetry = () => {
    loadBoardsByTeam(dummyTeamId);
  };

  useEffect(() => {
    loadBoardsByTeam(dummyTeamId);
  }, [loadBoardsByTeam]);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">ボード一覧</h1>
            <p className="text-gray-600 mt-2">プロジェクトのカンバンボードを管理</p>
          </div>
          <div className="flex gap-4">
            <Link href="/" className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">
              ホームに戻る
            </Link>
            <Button 
              onClick={() => setShowCreateModal(true)}
              className="bg-green-500 hover:bg-green-700"
            >
              新しいボードを作成
            </Button>
          </div>
        </div>

        {/* エラー表示 */}
        {ui.error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <strong>エラー:</strong> {ui.error}
            <button 
              onClick={handleRetry}
              className="ml-4 bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-sm"
            >
              再試行
            </button>
          </div>
        )}

        {/* ローディング */}
        {ui.isLoading && (
          <div className="text-center py-8">
            <div className="text-gray-600">読み込み中...</div>
          </div>
        )}

        {/* ボード一覧 */}
        {!ui.isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {boards.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="text-gray-700 text-lg">ボードがありません</div>
                <p className="text-gray-600 mt-2">新しいボードを作成してください</p>
              </div>
            ) : (
              boards.map((board) => (
                <div key={board.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{board.name}</h3>
                  {board.description && (
                    <p className="text-gray-600 mb-4">{board.description}</p>
                  )}
                  <div className="text-sm text-gray-700 mb-4">
                    作成日: {new Date(board.created_at).toLocaleDateString('ja-JP')}
                  </div>
                  <Link 
                    href={`/board/${board.id}`}
                    className="inline-block bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full text-center"
                  >
                    ボードを開く
                  </Link>
                </div>
              ))
            )}
          </div>
        )}

        {/* ボード作成モーダル */}
        <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)}>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">新しいボードを作成</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="boardName" className="block text-sm font-medium text-gray-700 mb-2">
                  ボード名 *
                </label>
                <Input
                  id="boardName"
                  type="text"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  placeholder="例: プロジェクトA開発"
                  className="w-full"
                  data-testid="board-name-input"
                />
              </div>
              
              <div>
                <label htmlFor="boardDescription" className="block text-sm font-medium text-gray-700 mb-2">
                  説明（任意）
                </label>
                <textarea
                  id="boardDescription"
                  value={newBoardDescription}
                  onChange={(e) => setNewBoardDescription(e.target.value)}
                  placeholder="ボードの説明を入力してください"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-600"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <Button
                onClick={() => setShowCreateModal(false)}
                className="bg-gray-500 hover:bg-gray-700"
                disabled={ui.isLoading}
              >
                キャンセル
              </Button>
              <Button
                onClick={handleCreateBoard}
                className="bg-green-500 hover:bg-green-700"
                disabled={ui.isLoading || !newBoardName.trim()}
              >
                {ui.isLoading ? '作成中...' : 'ボードを作成'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}