import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Shift, CreateShiftRequest, UpdateShiftRequest } from '../types/shift';
import { StaffProfileWithUser } from '../types/staff';
import { RequiredStaffSetting } from '../types/required-staff';
import ShiftCard from '../components/ShiftCard';
import ShiftModal from '../components/ShiftModal';
import IncomePanel from '../components/IncomePanel';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../hooks/useToast';
import {
  getWeekStart,
  getWeekEnd,
  formatDate,
  formatDateDisplay,
  getWeekDates,
  isSameDate,
} from '../utils/dateUtils';

export default function ShiftCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [staffList, setStaffList] = useState<StaffProfileWithUser[]>([]);
  const [requiredSettings, setRequiredSettings] = useState<RequiredStaffSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [modalPreselectedDate, setModalPreselectedDate] = useState<Date | undefined>();
  const [modalPreselectedStaffId, setModalPreselectedStaffId] = useState<string | undefined>();
  const [draggedShift, setDraggedShift] = useState<Shift | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [incomeRefreshTrigger, setIncomeRefreshTrigger] = useState(0);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { toasts, removeToast, success, error: showError } = useToast();

  const weekStart = getWeekStart(currentDate);
  const weekEnd = getWeekEnd(currentDate);
  const weekDates = getWeekDates(weekStart);

  useEffect(() => {
    fetchData();
  }, [currentDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [shiftsResponse, staffResponse, requiredResponse] = await Promise.all([
        axios.get<Shift[]>('/api/shifts', {
          params: {
            startDate: formatDate(weekStart),
            endDate: formatDate(weekEnd),
          },
        }),
        axios.get<StaffProfileWithUser[]>('/api/staff'),
        axios.get<RequiredStaffSetting[]>('/api/required-staff'),
      ]);

      setShifts(shiftsResponse.data);
      setStaffList(staffResponse.data.filter(staff => staff.isActive));
      setRequiredSettings(requiredResponse.data);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('データの取得に失敗しました');
      showError('データの取得に失敗しました');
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

  const getShiftsForDateAndStaff = (date: Date, staffId: string): Shift[] => {
    return shifts.filter(
      (shift) =>
        shift.staffId === staffId &&
        isSameDate(new Date(shift.workDate), date)
    );
  };

  const getShiftCountForDate = (date: Date): number => {
    return shifts.filter((shift) => isSameDate(new Date(shift.workDate), date)).length;
  };

  const getRequiredCountForDate = (date: Date): number => {
    const weekday = date.getDay();
    const settings = requiredSettings.filter(s => s.weekday === weekday);
    if (settings.length === 0) return 0;
    const total = settings.reduce((sum, s) => sum + s.requiredCount, 0);
    return Math.round(total / settings.length);
  };

  const openCreateModal = (date: Date, staffId?: string) => {
    setEditingShift(null);
    setModalPreselectedDate(date);
    setModalPreselectedStaffId(staffId);
    setIsModalOpen(true);
  };

  const openEditModal = (shift: Shift) => {
    setEditingShift(shift);
    setModalPreselectedDate(undefined);
    setModalPreselectedStaffId(undefined);
    setSelectedStaffId(shift.staffId);
    setIsModalOpen(true);
  };

  const handleSaveShift = async (data: CreateShiftRequest | UpdateShiftRequest) => {
    try {
      if (editingShift) {
        await axios.put(`/api/shifts/${editingShift.id}`, data);
        success('シフトを更新しました');
      } else {
        await axios.post('/api/shifts', data);
        success('シフトを作成しました');
      }
      await fetchData();
      setIncomeRefreshTrigger(prev => prev + 1);
    } catch (err) {
      console.error('Error saving shift:', err);
      throw err;
    }
  };

  const handleDeleteShift = async (shiftId: string) => {
    try {
      await axios.delete(`/api/shifts/${shiftId}`);
      await fetchData();
      setIncomeRefreshTrigger(prev => prev + 1);
      success('シフトを削除しました');
    } catch (err) {
      console.error('Error deleting shift:', err);
      showError('シフトの削除に失敗しました');
    }
  };

  const handleDragStart = (e: React.DragEvent, shift: Shift) => {
    setDraggedShift(shift);
    setSelectedStaffId(shift.staffId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, targetDate: Date, targetStaffId: string) => {
    e.preventDefault();
    
    if (!draggedShift) return;

    if (
      isSameDate(new Date(draggedShift.workDate), targetDate) &&
      draggedShift.staffId === targetStaffId
    ) {
      setDraggedShift(null);
      return;
    }

    try {
      await axios.put(`/api/shifts/${draggedShift.id}`, {
        staffId: targetStaffId,
        workDate: formatDate(targetDate),
      });
      await fetchData();
      setSelectedStaffId(targetStaffId);
      setIncomeRefreshTrigger(prev => prev + 1);
      success('シフトを移動しました');
    } catch (err) {
      console.error('Error moving shift:', err);
      showError('シフトの移動に失敗しました');
    } finally {
      setDraggedShift(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>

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
              <h1 className="text-3xl font-bold text-gray-900">シフトカレンダー</h1>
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
            <LoadingSpinner message="読み込み中..." />
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded mb-6">
            <p className="text-base text-red-700">{error}</p>
          </div>
        )}

        {/* Two Column Layout */}
        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendar - Left Column (2/3) */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left text-base font-semibold text-gray-700 border-r">
                          スタッフ
                        </th>
                        {weekDates.map((date) => {
                          const shiftCount = getShiftCountForDate(date);
                          const requiredCount = getRequiredCountForDate(date);
                          const isShortage = requiredCount > 0 && shiftCount < requiredCount;
                          const isExcess = requiredCount > 0 && shiftCount > requiredCount;

                          return (
                            <th
                              key={date.toISOString()}
                              className="px-4 py-3 text-center border-r min-w-[140px]"
                            >
                              <div className="text-base font-semibold text-gray-700">
                                {formatDateDisplay(date)}
                              </div>
                              {requiredCount > 0 && (
                                <div className={`text-xs mt-1 ${
                                  isShortage ? 'text-red-600 font-semibold' :
                                  isExcess ? 'text-orange-600' :
                                  'text-green-600'
                                }`}>
                                  {shiftCount} / {requiredCount} 人
                                  {isShortage && ' ⚠️'}
                                </div>
                              )}
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {staffList.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="px-4 py-8 text-center text-gray-600"
                          >
                            在籍中のスタッフがいません
                          </td>
                        </tr>
                      ) : (
                        staffList.map((staff) => (
                          <tr 
                            key={staff.id} 
                            className={`border-t hover:bg-gray-50 ${
                              selectedStaffId === staff.id ? 'bg-blue-50' : ''
                            }`}
                          >
                            <td className="px-4 py-4 border-r">
                              <button
                                onClick={() => setSelectedStaffId(staff.id)}
                                className="text-left w-full"
                              >
                                <div className="font-medium text-gray-900">
                                  {staff.user.name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  時給: {staff.hourlyWage.toLocaleString()}円
                                </div>
                              </button>
                            </td>
                            {weekDates.map((date) => {
                              const dayShifts = getShiftsForDateAndStaff(date, staff.id);
                              return (
                                <td
                                  key={`${staff.id}-${date.toISOString()}`}
                                  className="px-2 py-2 border-r align-top bg-white hover:bg-blue-50 transition-colors"
                                  onDragOver={handleDragOver}
                                  onDrop={(e) => handleDrop(e, date, staff.id)}
                                >
                                  <div className="space-y-2 min-h-[60px]">
                                    {dayShifts.map((shift) => (
                                      <ShiftCard
                                        key={shift.id}
                                        shift={shift}
                                        onEdit={openEditModal}
                                        onDelete={handleDeleteShift}
                                        draggable={true}
                                        onDragStart={handleDragStart}
                                      />
                                    ))}
                                    <button
                                      onClick={() => openCreateModal(date, staff.id)}
                                      className="w-full py-1 text-xs text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded border border-dashed border-blue-300 transition-colors"
                                    >
                                      + シフト追加
                                    </button>
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Summary */}
              <div className="mt-6 bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  この週の概要
                </h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-sm text-gray-600">総シフト数</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {shifts.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">確定シフト</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {shifts.filter((s) => s.isFixed).length}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">未確定シフト</p>
                    <p className="text-2xl font-bold text-gray-600">
                      {shifts.filter((s) => !s.isFixed).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Income Panel - Right Column (1/3) */}
            <div className="lg:col-span-1">
              <IncomePanel 
                staffId={selectedStaffId} 
                onRefresh={incomeRefreshTrigger}
              />
            </div>
          </div>
        )}
      </main>

      {/* Shift Modal */}
      <ShiftModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveShift}
        shift={editingShift}
        staffList={staffList}
        preselectedDate={modalPreselectedDate}
        preselectedStaffId={modalPreselectedStaffId}
      />
    </div>
  );
}
