import { AxiosError } from 'axios';

export interface AppError {
  message: string;
  code?: string;
  status?: number;
}

export const handleApiError = (error: unknown): AppError => {
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const message = error.response?.data?.error || error.response?.data?.message;

    switch (status) {
      case 400:
        return {
          message: message || '入力内容に誤りがあります',
          code: 'BAD_REQUEST',
          status
        };
      case 401:
        return {
          message: '認証に失敗しました。再度ログインしてください',
          code: 'UNAUTHORIZED',
          status
        };
      case 403:
        return {
          message: 'この操作を実行する権限がありません',
          code: 'FORBIDDEN',
          status
        };
      case 404:
        return {
          message: '要求されたリソースが見つかりません',
          code: 'NOT_FOUND',
          status
        };
      case 409:
        return {
          message: message || 'データの競合が発生しました',
          code: 'CONFLICT',
          status
        };
      case 500:
        return {
          message: 'サーバーエラーが発生しました。しばらく経ってから再度お試しください',
          code: 'SERVER_ERROR',
          status
        };
      default:
        return {
          message: message || 'エラーが発生しました',
          code: 'UNKNOWN',
          status
        };
    }
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      code: 'CLIENT_ERROR'
    };
  }

  return {
    message: '予期しないエラーが発生しました',
    code: 'UNKNOWN'
  };
};

export const showErrorToast = (error: unknown, toast: any) => {
  const appError = handleApiError(error);
  toast.error(appError.message);
};
