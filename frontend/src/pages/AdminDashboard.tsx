import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                店長ダッシュボード
              </h1>
              <p className="text-base text-gray-600 mt-1">
                ようこそ、{user?.name}さん
              </p>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition duration-200"
            >
              ログアウト
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: シフト管理 */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition duration-200">
            <div className="flex items-center mb-4">
              <div className="text-4xl mr-4">📅</div>
              <h2 className="text-xl font-semibold text-gray-800">
                シフト管理
              </h2>
            </div>
            <p className="text-base text-gray-600 mb-4">
              スタッフのシフトを作成・編集できます
            </p>
            <button 
              onClick={() => navigate('/admin/shifts')}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition duration-200"
            >
              シフトを見る
            </button>
          </div>

          {/* Card 2: スタッフ管理 */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition duration-200">
            <div className="flex items-center mb-4">
              <div className="text-4xl mr-4">👥</div>
              <h2 className="text-xl font-semibold text-gray-800">
                スタッフ管理
              </h2>
            </div>
            <p className="text-base text-gray-600 mb-4">
              スタッフ情報を管理できます
            </p>
            <button 
              onClick={() => navigate('/admin/staff')}
              className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition duration-200"
            >
              スタッフ一覧
            </button>
          </div>

          {/* Card 3: 年収管理 */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition duration-200">
            <div className="flex items-center mb-4">
              <div className="text-4xl mr-4">💰</div>
              <h2 className="text-xl font-semibold text-gray-800">
                年収管理
              </h2>
            </div>
            <p className="text-base text-gray-600 mb-4">
              スタッフの年収状況を確認できます
            </p>
            <button 
              onClick={() => navigate('/admin/income')}
              className="w-full py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition duration-200"
            >
              年収を見る
            </button>
          </div>
        </div>

        {/* User Info */}
        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            アカウント情報
          </h2>
          <div className="space-y-2 text-base">
            <p><span className="font-medium">名前:</span> {user?.name}</p>
            <p><span className="font-medium">メール:</span> {user?.email}</p>
            <p><span className="font-medium">権限:</span> 
              <span className="ml-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                管理者
              </span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
