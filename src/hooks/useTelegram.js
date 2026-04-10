/**
 * hooks/useTelegram.js
 * Provides access to the Telegram WebApp SDK and handles Mini App auth.
 */

import { useEffect, useState } from 'react';
import { verifyTelegramInitData } from '../api/tasks';

export function useTelegram() {
  const [tgUser, setTgUser]   = useState(null);
  const [isTgApp, setIsTgApp] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    const tg = window?.Telegram?.WebApp;

    if (tg && tg.initData) {
      // We are running inside Telegram Mini App
      setIsTgApp(true);
      tg.ready();          // Signal the app is ready
      tg.expand();         // Expand to full height

      verifyTelegramInitData(tg.initData)
        .then(({ user }) => {
          setTgUser(user);
          localStorage.setItem('tasksync_tg_user_id', String(user.telegram_user_id));
        })
        .catch((err) => {
          setError('Authentication failed. Please reopen the app.');
          console.error('[useTelegram] verify error:', err);
        })
        .finally(() => setLoading(false));
    } else {
      // Standalone browser mode – check localStorage for a stored user ID
      const storedId = localStorage.getItem('tasksync_tg_user_id');
      if (storedId) {
        setTgUser({ telegram_user_id: parseInt(storedId, 10) });
      }
      setLoading(false);
    }
  }, []);

  return { tgUser, isTgApp, loading, error };
}
