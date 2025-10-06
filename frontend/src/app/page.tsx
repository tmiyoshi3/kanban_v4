import Link from "next/link";

/**
 * カンバンアプリのホームページ
 * AGENTS.mdルール遵守: E2Eテスト対応
 */

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">
          Welcome to Kanban App
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          スクラムチーム向けのカンバンボード管理アプリケーション
        </p>
        
        <div className="space-y-4">
          <div className="flex gap-4 justify-center">
            <Link 
              href="/boards"
              className="inline-block bg-green-500 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition-colors"
            >
              ボード一覧・作成
            </Link>
            <Link 
              href="/board"
              className="inline-block bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg text-lg transition-colors"
            >
              サンプルボードを開く
            </Link>
          </div>
          
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">ボード管理</h3>
              <p className="text-gray-600">プロジェクトごとにカンバンボードを作成・管理</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">ドラッグ&ドロップ</h3>
              <p className="text-gray-600">直感的なカード移動でワークフローを管理</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">チーム協業</h3>
              <p className="text-gray-600">チームメンバーとリアルタイムで協業</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
