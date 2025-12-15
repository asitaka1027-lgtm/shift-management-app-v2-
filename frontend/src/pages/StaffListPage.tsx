import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { StaffProfileWithUser } from '../types/staff';

export default function StaffListPage() {
  const [staffList, setStaffList] = useState<StaffProfileWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStaffList();
  }, []);

  const fetchStaffList = async () => {
    try {
      setLoading(true);
      const response = await axios.get<StaffProfileWithUser[]>('/api/staff');
      setStaffList(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching staff list:', err);
      setError('スタッフ一覧の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const getEmploymentTypeLabel = (type: string) => {
    switch (type) {
      case 'HOUSEWIFE':
        return '主婦・主夫';
      case 'STUDENT':
        return '学生';
      case 'OTHER':
        return 'その他';
      default:
        return type;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <button
                onClick={() => navigate('/admin')}
                className="text-blue-600 hover:text-blue-800 mb-2 flex items-center text-base"
              >
                ← ダッシュボードに戻る
              </button>
              <h1 className="text-3xl font-bold text-gray-900">
                スタッフ管理
              </h1>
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
        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-lg text-gray-600">読み込み中...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded mb-6">
            <p className="text-base text-red-700">{error}</p>
          </div>
        )}

        {/* Staff List */}
        {!loading && !error && (
          <>
            <div className="mb-6 flex justify-between items-center">
              <p className="text-lg text-gray-600">
                全 {staffList.length} 名
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {staffList.map((staff) => (
                <div
                  key={staff.id}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition duration-200 p-6"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">
                          {staff.user.name}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            staff.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {staff.isActive ? '在籍中' : '退職'}
                        </span>
                      </div>
                      <p className="text-base text-gray-600">{staff.user.email}</p>
                    </div>
                    <button
                      onClick={() => navigate(`/admin/staff/${staff.id}`)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition duration-200"
                    >
                      詳細・編集
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">雇用区分</p>
                      <p className="text-base font-medium text-gray-900">
                        {getEmploymentTypeLabel(staff.employmentType)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">時給</p>
                      <p className="text-base font-medium text-gray-900">
                        {staff.hourlyWage.toLocaleString()}円
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">年収上限</p>
                      <p className="text-base font-medium text-gray-900">
                        {staff.annualIncomeLimit.toLocaleString()}円
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">希望週勤務時間</p>
                      <p className="text-base font-medium text-gray-900">
                        {staff.preferredWeeklyHours ?? '-'}時間
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {staffList.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl shadow-md">
                  <p className="text-lg text-gray-600">スタッフが登録されていません</p>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
