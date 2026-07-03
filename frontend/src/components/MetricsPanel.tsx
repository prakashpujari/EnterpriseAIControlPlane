import { useState, useEffect } from 'react';
import { Metrics, DriftStatus } from '../types';

export default function MetricsPanel() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [drift, setDrift] = useState<DriftStatus | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch('/api/metrics', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        setMetrics(data);

        const driftResponse = await fetch('/api/metrics/drift', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const driftData = await driftResponse.json();
        setDrift(driftData);
      } catch (error) {
        console.error('Error fetching metrics:', error);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Metrics</h2>

      {metrics && (
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Tokens (in/out):</span>
            <span>{metrics.promptTokens}/{metrics.completionTokens}</span>
          </div>
          <div className="flex justify-between">
            <span>Cost:</span>
            <span>${metrics.costUsd.toFixed(4)}</span>
          </div>
          <div className="flex justify-between">
            <span>Latency:</span>
            <span>{metrics.latencyMs}ms</span>
          </div>
          <div className="flex justify-between">
            <span>Model:</span>
            <span>{metrics.model}</span>
          </div>
        </div>
      )}

      {drift && (
        <div className="mt-4">
          <h3 className="text-sm font-medium mb-2">Drift Status</h3>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Model:</span>
              <span className={drift.modelDrift === 'stable' ? 'text-green-600' : 'text-red-600'}>
                {drift.modelDrift}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Data:</span>
              <span className={drift.dataDrift === 'stable' ? 'text-green-600' : 'text-red-600'}>
                {drift.dataDrift}
              </span>
            </div>
            <div className="flex justify-between">
              <span>User:</span>
              <span className={drift.userDrift === 'stable' ? 'text-green-600' : 'text-red-600'}>
                {drift.userDrift}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}