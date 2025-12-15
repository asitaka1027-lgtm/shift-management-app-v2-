import { useEffect, useState } from 'react';
import axios from 'axios';
import { IncomeInfo, IncomeZone } from '../types/income';

interface IncomePanelProps {
  staffId: string | null;
  onRefresh?: number; // 更新トリガー用
}

export default function IncomePanel({ staffId, onRefresh }: IncomePanelProps) {
  const [incomeInfo, setIncomeInfo] = useState<IncomeInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (staffId) {
      fetchIncomeInfo();
    } else {
      setIncomeInfo(null);
    }
  }, [staffId, onRefresh]);

  const fetchIncomeInfo = async () => {
    if (!staffId) return;

    try {
      setLoading(true);
      setError('');
      const response = await axios.get<IncomeInfo>(`/api/income/staff/${staffId}`);
      setIncomeInfo(response.data);
    } catch (err) {
      console.error('Error fetching income info:', err);
      setError('年収情報の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const getZoneColor = (zone: IncomeZone) => {
    switch (zone) {
      case 'SAFE':
        return 'bg-green-50 border-green-500 text-green-800';
      case 'WARNING':
        return 'bg-yellow-50 border-yellow-500 text-yellow-800';
      case 'DANGER':
        return 'bg-red-50 border-red-500 text-red-800';
    }
  };

  const getZoneLabel = (zone: IncomeZone) => {
    switch (zone) {
      case 'SAFE':
        return '✓ 安全ゾーン';
      case 'WARNING':
        return '⚠️ 注意ゾーン';
      case 'DANGER':
        return '🚨 危険ゾーン';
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

  if (!staffId) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          年収情報パネル
        </h3>
        <div className="text-center py-8 text-gray-500">
          スタッフのシフトを選択すると年収情報が表示されます
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          年収情報パネル
        </h3>
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">
          年収情報パネル
        </h3>
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  if (!incomeInfo) {
    return null;
  }

  const progressPercentage = (incomeInfo.expectedAnnualIncome / incomeInfo.annualIncomeLimit) * 100;

  return (
    <div className={`rounded-xl shadow-md p-6 border-l-4 ${getZoneColor(incomeInfo.zone)}`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-900">
          {incomeInfo.staffName} の年収情報
        </h3>
        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getZoneBadgeColor(incomeInfo.zone)}`}>
          {getZoneLabel(incomeInfo.zone)}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>年収予測</span>
          <span>{Math.round(progressPercentage)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              incomeInfo.zone === 'SAFE' ? 'bg-green-500' :
              incomeInfo.zone === 'WARNING' ? 'bg-yellow-500' :
              'bg-red-500'
            }`}
            style={{ width: `${Math.min(progressPercentage, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-white bg-opacity-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 mb-1">当年累計支給額</p>
          <p className="text-lg font-bold text-gray-900">
            ¥{incomeInfo.totalPaidThisYear.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            実績 {incomeInfo.pastShiftsCount || 0}シフト
          </p>
        </div>

        <div className="bg-white bg-opacity-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 mb-1">予定支給額</p>
          <p className="text-lg font-bold text-gray-900">
            ¥{incomeInfo.expectedFutureIncome.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            予定 {incomeInfo.futureShiftsCount || 0}シフト
          </p>
        </div>

        <div className="bg-white bg-opacity-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 mb-1">年収予測</p>
          <p className="text-xl font-bold text-gray-900">
            ¥{incomeInfo.expectedAnnualIncome.toLocaleString()}
          </p>
        </div>

        <div className="bg-white bg-opacity-50 rounded-lg p-3">
          <p className="text-xs text-gray-600 mb-1">年収上限</p>
          <p className="text-xl font-bold text-gray-900">
            ¥{incomeInfo.annualIncomeLimit.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Remaining */}
      <div className={`rounded-lg p-4 ${
        incomeInfo.remaining > 0 
          ? 'bg-white bg-opacity-50' 
          : 'bg-red-100 border border-red-300'
      }`}>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700">上限までの残り</span>
          <span className={`text-xl font-bold ${
            incomeInfo.remaining > 0 ? 'text-gray-900' : 'text-red-600'
          }`}>
            {incomeInfo.remaining > 0 ? '+' : ''}¥{incomeInfo.remaining.toLocaleString()}
          </span>
        </div>
        {incomeInfo.remaining < 0 && (
          <p className="text-xs text-red-600 mt-2">
            ⚠️ 年収上限を超過しています！シフトの調整が必要です。
          </p>
        )}
      </div>

      {/* Info */}
      <div className="mt-4 pt-4 border-t border-gray-300 text-xs text-gray-600">
        <div className="flex justify-between">
          <span>時給: ¥{incomeInfo.hourlyWage.toLocaleString()}</span>
          <span>対象年: {incomeInfo.year || new Date().getFullYear()}年</span>
        </div>
      </div>
    </div>
  );
}
