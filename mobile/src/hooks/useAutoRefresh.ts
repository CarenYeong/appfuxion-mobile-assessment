import { useEffect } from 'react';
import { useCampaignStore } from '../store/useCampaignStore';

// Polls the API on an interval so the dashboard stays "live".
export function useAutoRefresh(intervalMs: number) {
  const refresh = useCampaignStore((s) => s.refresh);
  useEffect(() => {
    const id = setInterval(() => {
      void refresh('background');
    }, intervalMs);
    return () => clearInterval(id);
  }, [refresh, intervalMs]);
}