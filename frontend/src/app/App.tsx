/**
 * Created by Muhamad Syafii
 * 28/12/2026 - muhamadsyafii4@gmail.com
 * Copyright (c) 2026.
 * All Rights Reserved
 */

import { useEffect } from 'react';
import { LoginPage } from '../features/auth/LoginPage';
import { LandingPage } from '../features/landing/LandingPage';
import { useAppStore } from '../shared/store/useAppStore';
import { PortalLayout } from './PortalLayout';

export function App() {
  const route = useAppStore((s) => s.route);
  const user = useAppStore((s) => s.user);
  const authLoading = useAppStore((s) => s.authLoading);
  const toast = useAppStore((s) => s.toast);

  const initApp = useAppStore((s) => s.initApp);
  const syncRouteFromBrowser = useAppStore((s) => s.syncRouteFromBrowser);
  const refreshAllData = useAppStore((s) => s.refreshAllData);

  useEffect(() => {
    void initApp();
  }, [initApp]);

  useEffect(() => {
    window.addEventListener('popstate', syncRouteFromBrowser);
    return () => {
      window.removeEventListener('popstate', syncRouteFromBrowser);
    };
  }, [syncRouteFromBrowser]);

  useEffect(() => {
    function handleCrossTabSync(e: StorageEvent) {
      if (e.key === 'sda.dummy.fleet.v5' && user) {
        void refreshAllData();
      }
    }
    window.addEventListener('storage', handleCrossTabSync);
    return () => {
      window.removeEventListener('storage', handleCrossTabSync);
    };
  }, [refreshAllData, user]);

  if (authLoading) {
    return (
      <div className="boot-screen" role="status" aria-live="polite">
        Memuat SDA — Software Development AI...
      </div>
    );
  }

  return (
    <>
      {route === 'landing' && <LandingPage />}
      {route === 'login' && <LoginPage />}
      {route === 'portal' && (user ? <PortalLayout /> : <LoginPage />)}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}

export default App;

