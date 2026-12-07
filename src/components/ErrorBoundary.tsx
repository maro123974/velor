import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('VELOR UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F3] dark:bg-[#0D0F12] px-6 text-center text-[#1E1B18] dark:text-[#F2EFEA]">
          <p className="font-latin-serif text-3xl tracking-[0.26em]">VELOR</p>
          <p className="mt-4 max-w-md text-sm text-[#5F5A54] dark:text-[#A9A39A]">
            حدث خطأ غير متوقع أثناء عرض الصفحة. يرجى إعادة التحميل للمتابعة.
          </p>
          <p className="mt-1 max-w-md text-xs text-[#7A746C] dark:text-[#88827A]">
            Something went wrong while rendering. Please reload to continue.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 h-11 rounded-full bg-[#1E1B18] dark:bg-[#F2EFEA] px-7 text-sm font-medium text-[#F8F6F3] dark:text-[#111316]"
          >
            إعادة التحميل / Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
