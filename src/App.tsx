import { Suspense, lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider } from './context/AppContext';
import { HomePage } from './pages/HomePage';

const GalleryPage = lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const MyDesignsPage = lazy(() =>
  import('./pages/MyDesignsPage').then((m) => ({ default: m.MyDesignsPage }))
);
const EditorPage = lazy(() =>
  import('./pages/EditorPage').then((m) => ({ default: m.EditorPage }))
);
const NewsCardLauncherPage = lazy(() =>
  import('./pages/QuickStudioPage').then((m) => ({ default: m.NewsCardLauncherPage }))
);
const ExamRoutinePage = lazy(() =>
  import('./pages/ExamRoutinePage').then((m) => ({ default: m.ExamRoutinePage }))
);
const BirthdayVideoPage = lazy(() =>
  import('./pages/BirthdayVideoPage').then((m) => ({ default: m.BirthdayVideoPage }))
);
const ResourceHubPage = lazy(() =>
  import('./pages/QuickStudioPage').then((m) => ({ default: m.ResourceHubPage }))
);
const CreatorsPage = lazy(() =>
  import('./pages/QuickStudioPage').then((m) => ({ default: m.CreatorsPage }))
);
const LoginPage = lazy(() =>
  import('./pages/QuickStudioPage').then((m) => ({ default: m.LoginPage }))
);

function PageSkeleton() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-emerald-200 border-t-[#0B5D1E] animate-spin" />
        <p className="text-sm font-semibold text-slate-500">লোড হচ্ছে...</p>
      </div>
    </div>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF7] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <HashRouter>
          <Suspense fallback={<PageSkeleton />}>
            <Routes>
              {/* Full-screen distraction-free editor */}
              <Route path="/editor" element={<EditorPage />} />
              <Route path="/editor/:templateId" element={<EditorPage />} />

              {/* Standard storefront layout */}
              <Route
                path="/"
                element={
                  <Layout>
                    <HomePage />
                  </Layout>
                }
              />
              <Route
                path="/popular"
                element={
                  <Layout>
                    <GalleryPage mode="popular" />
                  </Layout>
                }
              />
              <Route
                path="/templates"
                element={
                  <Layout>
                    <GalleryPage mode="templates" />
                  </Layout>
                }
              />
              <Route
                path="/designs"
                element={
                  <Layout>
                    <GalleryPage mode="designs" />
                  </Layout>
                }
              />
              <Route
                path="/my-designs"
                element={
                  <Layout>
                    <MyDesignsPage />
                  </Layout>
                }
              />
              <Route
                path="/resources"
                element={
                  <Layout>
                    <ResourceHubPage />
                  </Layout>
                }
              />
              <Route
                path="/news-card"
                element={
                  <Layout>
                    <NewsCardLauncherPage />
                  </Layout>
                }
              />
              <Route
                path="/exam-routine"
                element={
                  <Layout>
                    <ExamRoutinePage />
                  </Layout>
                }
              />
              <Route
                path="/birthday-video"
                element={
                  <Layout>
                    <BirthdayVideoPage />
                  </Layout>
                }
              />
              <Route
                path="/creators"
                element={
                  <Layout>
                    <CreatorsPage />
                  </Layout>
                }
              />
              <Route
                path="/login"
                element={
                  <Layout>
                    <LoginPage />
                  </Layout>
                }
              />
              <Route
                path="*"
                element={
                  <Layout>
                    <HomePage />
                  </Layout>
                }
              />
            </Routes>
          </Suspense>
          <ToastContainer />
        </HashRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
