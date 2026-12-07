import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Lỗi tải giao diện',
    };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    const msg = error instanceof Error ? error.message : String(error || '');
    console.error('ErrorBoundary caught error:', error, info.componentStack);

    const isStaleModuleMismatch =
      /Invalid hook call|Cannot read properties of null \(reading '(?:useState|useEffect|useContext|useRef|useMemo|useCallback)'\)|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
        msg
      );
    if (!isStaleModuleMismatch) return;

    try {
      const inIframe = (() => {
        try {
          return window.self !== window.top;
        } catch {
          return true;
        }
      })();
      if (inIframe) return;
      const last = Number(window.sessionStorage.getItem('tbgm_hook_reload_at') || 0);
      if (!Number.isFinite(last) || Date.now() - last > 30000) {
        window.sessionStorage.setItem('tbgm_hook_reload_at', String(Date.now()));
        window.location.reload();
      }
    } catch {
      // Ignore storage restrictions in constrained WebViews
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-rose-50 text-rose-950">
          <div className="max-w-md w-full rounded-3xl bg-white/95 border border-rose-200 shadow-xl p-8 text-center space-y-4">
            <div className="text-5xl">🧁</div>
            <h1 className="font-display font-bold text-xl">
              Tiệm Bánh Giấc Mơ đang tải lại...
            </h1>
            <p className="text-sm text-rose-700/80">
              Kết nối vừa chập chờn nhẹ trong trình duyệt. Bấm nút bên dưới để mở lại tiệm bánh ngay nhé!
            </p>
            <button
              type="button"
              onClick={() => {
                const win = window as unknown as { __tbgmHardReload?: () => void };
                if (typeof win.__tbgmHardReload === 'function') {
                  win.__tbgmHardReload();
                } else {
                  window.location.reload();
                }
              }}
              className="h-11 px-7 rounded-full text-sm font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-md cursor-pointer transition"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
