import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Shift } from '../types/shift';
import axios from 'axios';
import {
  getWeekStart,
  getWeekEnd,
  formatDate,
  formatDateDisplay,
  getWeekDates,
  isSameDate,
  calculateWorkHours,
} from '../utils/dateUtils';

export default function StaffMyPage() {
  const { user, logout } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const weekStart = getWeekStart(currentDate);
  const weekEnd = getWeekEnd(currentDate);
  const weekDates = getWeekDates(weekStart);

  useEffect(() => {
    fetchShifts();
  }, [currentDate]);

  const fetchShifts = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get<Shift[]>('/api/shifts', {
        params: {
          startDate: formatDate(weekStart),
          endDate: formatDate(weekEnd),
        },
      });
      
      setShifts(response.data);
    } catch (err) {
      console.error('Error fetching shifts:', err);
      setError('シフトの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getShiftsForDate = (date: Date): Shift[] => {
    return shifts.filter((shift) => isSameDate(new Date(shift.workDate), date));
  };

  // 週の合計勤務時間を計算
  const calculateWeeklyHours = (): number => {
    return shifts.reduce((total, shift) => {
      return total + calculateWorkHours(shift.startTime, shift.endTime);
    }, 0);
  };

  // 週の合計予定給与を計算
  const calculateWeeklyEarnings = (): number => {
    if (!user?.staffProfile) return 0;
    const hourlyWage = user.staffProfile.hourlyWage;
    const totalHours = calculateWeeklyHours();
    return Math.round(totalHours * hourlyWage);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                マイページ
              </h1>
              <p className="text-base text-gray-600 mt-1">
                {user?.name}さん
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
        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            プロフィール情報
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex justify-between py-2 border-b">
              <span className="font-medium text-gray-700">名前</span>
              <span className="text-gray-900">{user?.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="font-medium text-gray-700">メールアドレス</span>
              <span className="text-gray-900">{user?.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="font-medium text-gray-700">雇用区分</span>
              <span className="text-gray-900">
                {user?.staffProfile?.employmentType === 'HOUSEWIFE' && '主婦・主夫'}
                {user?.staffProfile?.employmentType === 'STUDENT' && '学生'}
                {user?.staffProfile?.employmentType === 'OTHER' && 'その他'}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="font-medium text-gray-700">時給</span>
              <span className="text-gray-900">
                {user?.staffProfile?.hourlyWage?.toLocaleString()}円
              </span>
            </div>
            {user?.staffProfile?.preferredWeeklyHours && (
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium text-gray-700">希望週勤務時間</span>
                <span className="text-gray-900">
                  {user.staffProfile.preferredWeeklyHours}時間
                </span>
              </div>
            )}
            <div className="flex justify-between py-2 border-b">
              <span className="font-medium text-gray-700">在籍状況</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                user?.staffProfile?.isActive 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {user?.staffProfile?.isActive ? '在籍中' : '休職中'}
              </span>
            </div>
          </div>
        </div>

        {/* Week Navigation */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex items-center justify-between">
            <button
              onClick={goToPreviousWeek}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition duration-200"
            >
              ← 前の週
            </button>
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-900">
                {formatDateDisplay(weekStart)} 〜 {formatDateDisplay(weekEnd)}
              </h2>
              <button
                onClick={goToToday}
                className="mt-2 text-sm text-blue-600 hover:text-blue-800"
              >
                今週に戻る
              </button>
            </div>
            <button
              onClick={goToNextWeek}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition duration-200"
            >
              次の週 →
            </button>
          </div>
        </div>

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

        {/* Shift Calendar */}
        {!loading && !error && (
          <>
            <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
              <div className="overflow-x-auto">
                <div className="grid grid-cols-7 gap-2 p-4">
                  {weekDates.map((date) => {
                    const dayShifts = getShiftsForDate(date);
                    const isToday = isSameDate(date, new Date());

                    return (
                      <div
                        key={date.toISOString()}
                        className={`min-h-[200px] border-2 rounded-lg p-3 ${
                          isToday ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        }`}
                      >
                        <div className={`text-center mb-3 pb-2 border-b ${
                          isToday ? 'border-blue-300' : 'border-gray-200'
                        }`}>
                          <div className={`text-base font-semibold ${
                            isToday ? 'text-blue-700' : 'text-gray-700'
                          }`}>
                            {formatDateDisplay(date)}
                          </div>
                          {isToday && (
                            <div className="text-xs text-blue-600 font-medium mt-1">
                              今日
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          {dayShifts.length === 0 ? (
                            <div className="text-center text-gray-400 text-sm py-4">
                              休み
                            </div>
                          ) : (
                            dayShifts.map((shift) => (
                              <div
                                key={shift.id}
                                className={`p-3 rounded-lg text-sm ${
                                  shift.isFixed
                                    ? 'bg-blue-100 border border-blue-300'
                                    : 'bg-gray-100 border border-gray-300'
                                }`}
                              >
                                <div className="font-semibold text-gray-900 mb-1">
                                  {shift.startTime} - {shift.endTime}
                                </div>
                                {shift.position && (
                                  <div className="text-xs text-gray-600 mb-1">
                                    📍 {shift.position}
                                  </div>
                                )}
                                <div className="text-xs text-gray-500">
                                  {calculateWorkHours(shift.startTime, shift.endTime).toFixed(1)}時間
                                </div>
                                {shift.isFixed && (
                                  <div className="text-xs text-blue-600 font-medium mt-1">
                                    ✓ 確定
                                  </div>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Weekly Summary */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                この週の概要
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-blue-700 font-medium mb-1">総シフト数</p>
                  <p className="text-3xl font-bold text-blue-900">
                    {shifts.length}
                  </p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-green-700 font-medium mb-1">総勤務時間</p>
                  <p className="text-3xl font-bold text-green-900">
                    {calculateWeeklyHours().toFixed(1)}h
                  </p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-purple-700 font-medium mb-1">予定給与</p>
                  <p className="text-3xl font-bold text-purple-900">
                    ¥{calculateWeeklyEarnings().toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Info */}
              <div className="mt-4 pt-4 border-t text-sm text-gray-600">
                <p>
                  ※ 予定給与は時給 ¥{user?.staffProfile?.hourlyWage.toLocaleString()} × 勤務時間で計算されています
                </p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
