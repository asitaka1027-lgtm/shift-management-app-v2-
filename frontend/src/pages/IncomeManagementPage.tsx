import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { IncomeInfo, IncomeZone } from '../types/income';

export default function IncomeManagementPage() {
  const [incomeList, setIncomeList] = useState<IncomeInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchIncomeList();
  }, []);

  const fetchIncomeList = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get<IncomeInfo[]>('/api/income/all');
      setIncomeList(response.data);
    } catch (err) {
      console.error('Error fetching income list:', err);
      setError('年収情報の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const getZoneColor = (zone: IncomeZone) => {
    switch (zone) {
      case 'SAFE':
        return 'bg-green-50 border-green-300';
      case 'WARNING':
        return 'bg-yellow-50 border-yellow-300';
      case 'DANGER':
        return 'bg-red-50 border-red-300';
    }
  };

  const getZoneLabel = (zone: IncomeZone) => {
    switch (zone) {
      case 'SAFE':
        return '✓ 安全';
      case 'WARNING':
        return '⚠️ 注意';
      case 'DANGER':
        return '🚨 危険';
    }
  };

  const getZoneBadgeColor = (zone: IncomeZone) => {
    switch (zone) {
      case 'SAFE':
        return 'bg-green-100 text-green-800';
      case 'WARNING':
        return 'bg-yellow-100 text-yellow-800';
      case 'DANGER':
        return 'bg-red-100 text-red-800';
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
              <h1 className="text-3xl font-bold text-gray-900">年収管理</h1>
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

        {/* Income List */}
        {!loading && !error && (
          <>
            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-green-50 border-2 border-green-300 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-700 font-medium mb-1">安全ゾーン</p>
                    <p className="text-3xl font-bold text-green-900">
                      {incomeList.filter(i => i.zone === 'SAFE').length}
                    </p>
                  </div>
                  <div className="text-4xl">✓</div>
                </div>
              </div>

              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-yellow-700 font-medium mb-1">注意ゾーン</p>
                    <p className="text-3xl font-bold text-yellow-900">
                      {incomeList.filter(i => i.zone === 'WARNING').length}
                    </p>
                  </div>
                  <div className="text-4xl">⚠️</div>
                </div>
              </div>

              <div className="bg-red-50 border-2 border-red-300 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-red-700 font-medium mb-1">危険ゾーン</p>
                    <p className="text-3xl font-bold text-red-900">
                      {incomeList.filter(i => i.zone === 'DANGER').length}
                    </p>
                  </div>
                  <div className="text-4xl">🚨</div>
                </div>
              </div>
            </div>

            {/* Staff List */}
            <div className="space-y-4">
              {incomeList.length === 0 ? (
                <div className="bg-white rounded-xl shadow-md p-8 text-center">
                  <p className="text-lg text-gray-600">在籍中のスタッフがいません</p>
                </div>
              ) : (
                incomeList.map((income) => {
                  const progressPercentage = (income.expectedAnnualIncome / income.annualIncomeLimit) * 100;

                  return (
                    <div
                      key={income.staffId}
                      className={`rounded-xl shadow-md p-6 border-2 ${getZoneColor(income.zone)}`}
                    >
                      {/* Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-1">
                            {income.staffName}
                          </h3>
                          <p className="text-sm text-gray-600">
                            時給: ¥{income.hourlyWage.toLocaleString()}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getZoneBadgeColor(income.zone)}`}>
                          {getZoneLabel(income.zone)}
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span>年収予測進捗</span>
                          <span>{Math.round(progressPercentage)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              income.zone === 'SAFE' ? 'bg-green-500' :
                              income.zone === 'WARNING' ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div>
                          <p className="text-xs text-gray-600 mb-1">累計支給額</p>
                          <p className="text-base font-semibold text-gray-900">
                            ¥{income.totalPaidThisYear.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 mb-1">予定支給額</p>
                          <p className="text-base font-semibold text-gray-900">
                            ¥{income.expectedFutureIncome.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 mb-1">年収予測</p>
                          <p className="text-base font-semibold text-gray-900">
                            ¥{income.expectedAnnualIncome.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 mb-1">残り</p>
                          <p className={`text-base font-semibold ${
                            income.remaining > 0 ? 'text-gray-900' : 'text-red-600'
                          }`}>
                            {income.remaining > 0 ? '+' : ''}¥{income.remaining.toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {/* Warning */}
                      {income.remaining < 0 && (
                        <div className="mt-3 p-3 bg-red-100 border border-red-300 rounded-lg">
                          <p className="text-sm text-red-700 font-medium">
                            ⚠️ 年収上限を超過しています！シフトの調整が必要です。
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
