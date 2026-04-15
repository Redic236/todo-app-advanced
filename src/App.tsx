import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Home from './pages/Home/Home';

const TaskDetail = lazy(() => import('./pages/TaskDetail/TaskDetail'));
const AddTask = lazy(() => import('./pages/AddTask/AddTask'));

function RouteFallback() {
  return (
    <div className="text-center text-ink-500 dark:text-ink-400 py-16 text-sm">载入中…</div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route
          path="/tasks/new"
          element={
            <Suspense fallback={<RouteFallback />}>
              <AddTask />
            </Suspense>
          }
        />
        <Route
          path="/tasks/:id"
          element={
            <Suspense fallback={<RouteFallback />}>
              <TaskDetail />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
