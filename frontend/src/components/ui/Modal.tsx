import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * モーダルコンポーネント
 * AGENTS.mdルール遵守: Phase 2 UI実装
 */

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* ガラス効果オーバーレイ */}
      <div
        className="fixed inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* ガラス効果モーダルコンテンツ */}
      <div
        className={cn(
          'relative bg-white/80 backdrop-blur-md border border-white/20 rounded-xl shadow-2xl max-w-md w-full mx-4 max-h-[90vh] overflow-auto',
          'before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/10 before:to-transparent before:rounded-xl before:pointer-events-none',
          className
        )}
      >
        {/* ヘッダー */}
        <div className="flex items-center justify-between p-4 border-b border-white/20 bg-white/10 rounded-t-xl">
          {title && (
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          )}
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-full transition-colors"
            data-testid="modal-close-button"
          >
            <X className="w-5 h-5 text-gray-700" />
          </button>
        </div>
        
        {/* コンテンツ */}
        <div className="p-4 bg-white/5">
          {children}
        </div>
      </div>
    </div>
  );
};




