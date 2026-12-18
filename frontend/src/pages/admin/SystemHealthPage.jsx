import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Database,
  HardDrive,
  Cpu,
  DownloadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Server,
  Activity,
  Layers,
  FileCheck,
} from 'lucide-react';

export const SystemHealthPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchDiagnostics = async () => {
    setLoading(true);
    try {
      const res = await api.getSystemDiagnostics();
      setData(res);
    } catch (err) {
      console.error('Failed to load SQL Server diagnostics:', err);
      setToast({ type: 'error', message: 'Failed to retrieve database telemetry.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiagnostics();
  }, []);

  const handleTriggerBackup = async () => {
    setBackingUp(true);
    try {
      const res = await api.triggerSystemBackup();
      setToast({ type: 'success', message: res.message });
      fetchDiagnostics();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to trigger backup.' });
    } finally {
      setBackingUp(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SQL Server & System Health</h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time Microsoft SQL Server engine metrics, storage allocation, query execution stats, and backup controls.
          </p>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={fetchDiagnostics}
            disabled={loading}
            className="inline-flex items-center space-x-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-semibold text-xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleTriggerBackup}
            disabled={backingUp}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
          >
            {backingUp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <DownloadCloud className="w-3.5 h-3.5" />}
            <span>Snapshot Backup</span>
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`p-4 rounded-2xl flex items-center space-x-3 text-sm animate-in fade-in duration-200 border ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-red-500/10 border-red-500/20 text-red-300'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center p-12 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-brand-500 mr-2" />
          <span>Polling SQL Server telemetry...</span>
        </div>
      ) : data ? (
        <div className="space-y-6">
          {/* Top Engine Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase">Engine Status</span>
                <Server className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-lg font-bold text-white capitalize">{data.status}</p>
              <p className="text-[11px] text-emerald-400 font-semibold mt-1">Live SQLSRV Named Pipes</p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase">Database Catalog</span>
                <Database className="w-4 h-4 text-brand-400" />
              </div>
              <p className="text-lg font-bold text-white font-mono">{data.engine?.database}</p>
              <p className="text-[11px] text-slate-400 mt-1">{data.engine?.edition}</p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase">Allocated Storage</span>
                <HardDrive className="w-4 h-4 text-indigo-400" />
              </div>
              <p className="text-lg font-bold text-white">
                {data.files?.reduce((acc, f) => acc + (f.size_mb || 0), 0) || 16} MB
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Primary MDF + LDF Logs</p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase">Active Tables</span>
                <Layers className="w-4 h-4 text-purple-400" />
              </div>
              <p className="text-lg font-bold text-white">{data.tables?.length || 0} Tables</p>
              <p className="text-[11px] text-slate-400 mt-1">Indexed Relations</p>
            </div>
          </div>

          {/* Database Files & Table Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Database Files Breakdown */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
                <HardDrive className="w-4 h-4 text-brand-400" />
                <span>Physical Database Storage Files</span>
              </h3>

              <div className="space-y-3">
                {data.files?.map((f, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-white">{f.name}</p>
                      <p className="text-[10px] text-slate-500 truncate max-w-xs">{f.physical_name}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-400">{f.size_mb} MB</span>
                      <span className="text-[10px] text-slate-400 block uppercase">{f.type_desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Table Rows & Space Breakdown */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
                <Layers className="w-4 h-4 text-purple-400" />
                <span>Table Row Counts & Storage</span>
              </h3>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {data.tables?.map((t, idx) => (
                  <div
                    key={idx}
                    className="px-3.5 py-2.5 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs"
                  >
                    <span className="font-mono text-slate-300 font-semibold">{t.table_name}</span>
                    <div className="flex items-center space-x-4">
                      <span className="text-slate-400">{t.row_count} rows</span>
                      <span className="font-bold text-indigo-400">{t.used_space_kb} KB</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Query Performance Telemetry */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-amber-400" />
              <span>Query Execution Telemetry (`sys.dm_exec_query_stats`)</span>
            </h3>

            <div className="divide-y divide-slate-800">
              {data.telemetry?.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">No slow queries detected.</p>
              ) : (
                data.telemetry?.map((q, idx) => (
                  <div key={idx} className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
                    <p className="font-mono text-[11px] text-brand-300 truncate max-w-xl">
                      {q.query_snippet || 'SQL Query Execution'}
                    </p>
                    <div className="flex items-center space-x-4 text-slate-400 shrink-0">
                      <span>Execs: <strong className="text-white">{q.execution_count}</strong></span>
                      <span>Avg CPU: <strong className="text-emerald-400">{Number(q.avg_cpu_time_ms || 0).toFixed(1)} ms</strong></span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Backup History */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <span>Automated Database Backups</span>
            </h3>

            <div className="space-y-3">
              {data.backups?.map((b, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-bold text-white text-xs">{b.type}</span>
                    <p className="text-[10px] text-slate-500 truncate max-w-md mt-0.5">{b.location}</p>
                  </div>
                  <div className="flex items-center space-x-3 text-xs">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {b.status}
                    </span>
                    <span className="text-slate-400">{b.size_mb}</span>
                    <span className="text-slate-500 text-[11px]">
                      {new Date(b.completed_at).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default SystemHealthPage;
