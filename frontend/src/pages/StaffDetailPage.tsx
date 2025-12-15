import { useEffect, useState, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { StaffProfileWithUser, UpdateStaffRequest } from '../types/staff';
import { EmploymentType } from '../types/auth';

export default function StaffDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [staff, setStaff] = useState<StaffProfileWithUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  // フォーム状態
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    employmentType: 'OTHER' as EmploymentType,
    hourlyWage: 0,
    annualIncomeLimit: 1030000,
    isActive: true,
    preferredWeeklyHours: 0,
  });

  useEffect(() => {
    if (id) {
      fetchStaffDetail();
    }
  }, [id]);

  const fetchStaffDetail = async () => {
    try {
      setLoading(true);
      const response = await axios.get<StaffProfileWithUser>(`/api/staff/${id}`);
      setStaff(response.data);
      
      // フォームに初期値を設定
      setFormData({
        name: response.data.user.name,
        email: response.data.user.email,
        employmentType: response.data.employmentType,
        hourlyWage: response.data.hourlyWage,
        annualIncomeLimit: response.data.annualIncomeLimit,
        isActive: response.data.isActive,
        preferredWeeklyHours: response.data.preferredWeeklyHours ?? 0,
      });
      setError('');
    } catch (err) {
      console.error('Error fetching staff detail:', err);
      setError('スタッフ情報の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setSaving(true);

    try {
      const updateData: UpdateStaffRequest = {
        name: formData.name,
        email: formData.email,
        employmentType: formData.employmentType,
        hourlyWage: Number(formData.hourlyWage),
        annualIncomeLimit: Number(formData.annualIncomeLimit),
        isActive: formData.isActive,
        preferredWeeklyHours: formData.preferredWeeklyHours > 0 ? Number(formData.preferredWeeklyHours) : null,
      };

      const response = await axios.put<StaffProfileWithUser>(`/api/staff/${id}`, updateData);
      setStaff(response.data);
      setSuccessMessage('スタッフ情報を更新しました');
      
      // 3秒後にメッセージを消す
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      console.error('Error updating staff:', err);
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.error || '更新に失敗しました');
      } else {
        setError('更新に失敗しました');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!confirm('このスタッフを退職状態にしますか?')) {
      return;
    }

    try {
      await axios.delete(`/api/staff/${id}`);
      navigate('/admin/staff');
    } catch (err) {
      console.error('Error deactivating staff:', err);
      setError('退職処理に失敗しました');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-lg text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600">スタッフが見つかりません</p>
          <button
            onClick={() => navigate('/admin/staff')}
            className="mt-4 text-blue-600 hover:text-blue-800"
          >
            ← スタッフ一覧に戻る
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <button
                onClick={() => navigate('/admin/staff')}
                className="text-blue-600 hover:text-blue-800 mb-2 flex items-center text-base"
              >
                ← スタッフ一覧に戻る
              </button>
              <h1 className="text-3xl font-bold text-gray-900">
                スタッフ詳細・編集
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-6 rounded">
            <p className="text-base text-green-700">{successMessage}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-6 rounded">
            <p className="text-base text-red-700">{error}</p>
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-base font-medium text-gray-700 mb-2">
                名前 <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-base font-medium text-gray-700 mb-2">
                メールアドレス <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Employment Type */}
            <div>
              <label htmlFor="employmentType" className="block text-base font-medium text-gray-700 mb-2">
                雇用区分 <span className="text-red-500">*</span>
              </label>
              <select
                id="employmentType"
                value={formData.employmentType}
                onChange={(e) => setFormData({ ...formData, employmentType: e.target.value as EmploymentType })}
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="HOUSEWIFE">主婦・主夫</option>
                <option value="STUDENT">学生</option>
                <option value="OTHER">その他</option>
              </select>
            </div>

            {/* Hourly Wage */}
            <div>
              <label htmlFor="hourlyWage" className="block text-base font-medium text-gray-700 mb-2">
                時給（円） <span className="text-red-500">*</span>
              </label>
              <input
                id="hourlyWage"
                type="number"
                min="0"
                step="1"
                value={formData.hourlyWage}
                onChange={(e) => setFormData({ ...formData, hourlyWage: Number(e.target.value) })}
                required
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Annual Income Limit */}
            <div>
              <label htmlFor="annualIncomeLimit" className="block text-base font-medium text-gray-700 mb-2">
                年収上限（円） <span className="text-red-500">*</span>
              </label>
              <input
                id="annualIncomeLimit"
                type="number"
                min="0"
                step="1"
                value={formData.annualIncomeLimit}
                onChange={(e) => setFormData({ ...formData, annualIncomeLimit: Number(e.target.value) })}
                required
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="mt-2 text-sm text-gray-500">
                一般的な値: 103万円、130万円、150万円など
              </p>
            </div>

            {/* Preferred Weekly Hours */}
            <div>
              <label htmlFor="preferredWeeklyHours" className="block text-base font-medium text-gray-700 mb-2">
                希望週勤務時間
              </label>
              <input
                id="preferredWeeklyHours"
                type="number"
                min="0"
                step="0.5"
                value={formData.preferredWeeklyHours}
                onChange={(e) => setFormData({ ...formData, preferredWeeklyHours: Number(e.target.value) })}
                className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Is Active */}
            <div className="flex items-center">
              <input
                id="isActive"
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="isActive" className="ml-3 text-base font-medium text-gray-700">
                在籍中
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg text-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? '保存中...' : '保存'}
              </button>
              <button
                type="button"
                onClick={handleDeactivate}
                className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition duration-200"
              >
                退職処理
              </button>
            </div>
          </form>
        </div>

        {/* Metadata */}
        <div className="mt-6 bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">メタデータ</h3>
          <div className="space-y-2 text-base text-gray-600">
            <p><span className="font-medium">スタッフID:</span> {staff.id}</p>
            <p><span className="font-medium">登録日:</span> {new Date(staff.createdAt).toLocaleString('ja-JP')}</p>
            <p><span className="font-medium">最終更新:</span> {new Date(staff.updatedAt).toLocaleString('ja-JP')}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
