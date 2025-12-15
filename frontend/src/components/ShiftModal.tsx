import { useState, useEffect, FormEvent } from 'react';
import { Shift, CreateShiftRequest, UpdateShiftRequest } from '../types/shift';
import { StaffProfileWithUser } from '../types/staff';
import { formatDate } from '../utils/dateUtils';

interface ShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: CreateShiftRequest | UpdateShiftRequest) => Promise<void>;
  shift?: Shift | null;
  staffList: StaffProfileWithUser[];
  preselectedDate?: Date;
  preselectedStaffId?: string;
}

export default function ShiftModal({
  isOpen,
  onClose,
  onSave,
  shift,
  staffList,
  preselectedDate,
  preselectedStaffId,
}: ShiftModalProps) {
  const [formData, setFormData] = useState({
    staffId: '',
    workDate: '',
    startTime: '09:00',
    endTime: '17:00',
    position: '',
    isFixed: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (shift) {
        // 編集モード
        setFormData({
          staffId: shift.staffId,
          workDate: shift.workDate.split('T')[0],
          startTime: shift.startTime,
          endTime: shift.endTime,
          position: shift.position || '',
          isFixed: shift.isFixed,
        });
      } else {
        // 新規作成モード
        setFormData({
          staffId: preselectedStaffId || '',
          workDate: preselectedDate ? formatDate(preselectedDate) : '',
          startTime: '09:00',
          endTime: '17:00',
          position: '',
          isFixed: false,
        });
      }
      setError('');
    }
  }, [isOpen, shift, preselectedDate, preselectedStaffId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (shift) {
        // 更新
        await onSave({
          staffId: formData.staffId,
          workDate: formData.workDate,
          startTime: formData.startTime,
          endTime: formData.endTime,
          position: formData.position || undefined,
          isFixed: formData.isFixed,
        });
      } else {
        // 新規作成
        await onSave({
          staffId: formData.staffId,
          workDate: formData.workDate,
          startTime: formData.startTime,
          endTime: formData.endTime,
          position: formData.position || undefined,
          isFixed: formData.isFixed,
        });
      }
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'エラーが発生しました');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {shift ? 'シフト編集' : 'シフト作成'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Staff */}
            <div>
              <label htmlFor="staffId" className="block text-sm font-medium text-gray-700 mb-2">
                スタッフ <span className="text-red-500">*</span>
              </label>
              <select
                id="staffId"
                value={formData.staffId}
                onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                required
                className="w-full px-3 py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">選択してください</option>
                {staffList.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.user.name} （時給: {staff.hourlyWage.toLocaleString()}円）
                  </option>
                ))}
              </select>
            </div>

            {/* Work Date */}
            <div>
              <label htmlFor="workDate" className="block text-sm font-medium text-gray-700 mb-2">
                勤務日 <span className="text-red-500">*</span>
              </label>
              <input
                id="workDate"
                type="date"
                value={formData.workDate}
                onChange={(e) => setFormData({ ...formData, workDate: e.target.value })}
                required
                className="w-full px-3 py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Start Time */}
            <div>
              <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-2">
                開始時刻 <span className="text-red-500">*</span>
              </label>
              <input
                id="startTime"
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                required
                className="w-full px-3 py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* End Time */}
            <div>
              <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-2">
                終了時刻 <span className="text-red-500">*</span>
              </label>
              <input
                id="endTime"
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                required
                className="w-full px-3 py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Position */}
            <div>
              <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-2">
                配置場所
              </label>
              <input
                id="position"
                type="text"
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                placeholder="例: レジ、品出し"
                className="w-full px-3 py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Is Fixed */}
            <div className="flex items-center">
              <input
                id="isFixed"
                type="checkbox"
                checked={formData.isFixed}
                onChange={(e) => setFormData({ ...formData, isFixed: e.target.checked })}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="isFixed" className="ml-2 text-sm font-medium text-gray-700">
                シフトを確定する
              </label>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                キャンセル
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? '保存中...' : '保存'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
