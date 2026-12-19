import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'অপ্রত্যাশিত একটি সমস্যা হয়েছে।' };
  }

  componentDidCatch(error: Error): void {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F8F5] dark:bg-[#09110E]">
          <div className="max-w-md w-full bg-white dark:bg-[#101C16] rounded-3xl p-8 border border-slate-200 dark:border-emerald-950 text-center space-y-4 shadow-lg">
            <h1 className="text-xl font-extrabold text-[#0F172A] dark:text-white">
              একটি সাময়িক সমস্যা হয়েছে
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              পৃষ্ঠাটি রিলোড করে আবার চেষ্টা করুন। আপনার কাজ অটো-সেভে সংরক্ষিত রয়েছে।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-xl brand-gradient text-white text-sm font-bold"
            >
              রিলোড করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
