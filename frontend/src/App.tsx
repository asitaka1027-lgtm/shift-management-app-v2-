import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import StaffListPage from './pages/StaffListPage';
import StaffDetailPage from './pages/StaffDetailPage';
import ShiftCalendarPage from './pages/ShiftCalendarPage';
import IncomeManagementPage from './pages/IncomeManagementPage';
import StaffMyPage from './pages/StaffMyPage';

// ルートリダイレクトコンポーネント
function RootRedirect() {
  const { user, loading } = useAuth();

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

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ロールに応じてリダイレクト
  if (user.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  } else {
    return <Navigate to="/staff" replace />;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
        <Routes>
          {/* ルート */}
          <Route path="/" element={<RootRedirect />} />

          {/* ログインページ */}
          <Route path="/login" element={<LoginPage />} />

          {/* 管理者用ルート */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          {/* スタッフ一覧 */}
          <Route
            path="/admin/staff"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <StaffListPage />
              </ProtectedRoute>
            }
          />
          
          {/* スタッフ詳細・編集 */}
          <Route
            path="/admin/staff/:id"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <StaffDetailPage />
              </ProtectedRoute>
            }
          />
          
          {/* シフトカレンダー */}
          <Route
            path="/admin/shifts"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <ShiftCalendarPage />
              </ProtectedRoute>
            }
          />
          
          {/* 年収管理 */}
          <Route
            path="/admin/income"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <IncomeManagementPage />
              </ProtectedRoute>
            }
          />

          {/* スタッフ用ルート */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['STAFF']}>
                <StaffMyPage />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              fontSize: '14px',
              padding: '12px 20px',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
