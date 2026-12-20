import * as React from 'react';
import { LoginForm } from './LoginForm';

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-muted)]">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginForm />
    </React.Suspense>
  );
}
