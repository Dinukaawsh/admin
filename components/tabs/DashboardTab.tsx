'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Play, RotateCcw, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { triggerEndpoint, resetState, getState } from '@/lib/api';
import { useAuth } from '@/lib/auth';

const TRIGGERS = [
  { label: 'Daily Leave Summary', path: '/test-daily-summary', color: 'text-blue-400' },
  { label: 'Daily Update Reminder', path: '/daily-updates/reminder', color: 'text-yellow-400' },
  { label: 'Noon Check', path: '/daily-updates/noon-check', color: 'text-orange-400' },
  { label: 'Evening Reconcile (7 PM)', path: '/daily-updates/evening-reconcile', color: 'text-green-400' },
  { label: 'Squad Notification', path: '/test-squad-notification', color: 'text-purple-400' },
  { label: 'Monthly Summary', path: '/test-monthly-summary', color: 'text-pink-400' },
  { label: 'Run All Daily', path: '/daily-updates/run-all', color: 'text-indigo-400' },
];

export default function DashboardTab() {
  const { token } = useAuth();
  const [running, setRunning] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);
  const [showOutput, setShowOutput] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [stateData, setStateData] = useState<object | null>(null);
  const [showState, setShowState] = useState(false);
  const [loadingState, setLoadingState] = useState(false);

  async function runTrigger(path: string, label: string) {
    setRunning(path);
    setOutput(null);
    setShowOutput(false);
    try {
      const result = await triggerEndpoint(token, path);
      setOutput(JSON.stringify(result, null, 2));
      setShowOutput(true);
      toast.success(`${label} triggered (HTTP ${result.status})`);
    } catch (e) {
      toast.error(`Failed to trigger ${label}`);
    } finally {
      setRunning(null);
    }
  }

  async function doReset() {
    setResetting(true);
    try {
      const result = await resetState(token);
      toast.success('Daily state reset successfully.');
      setOutput(JSON.stringify(result, null, 2));
      setShowOutput(true);
    } catch {
      toast.error('Failed to reset state.');
    } finally {
      setResetting(false);
      setConfirmReset(false);
    }
  }

  async function loadState() {
    setLoadingState(true);
    try {
      const data = await getState(token);
      setStateData(data);
      setShowState(true);
    } catch {
      toast.error('Failed to load state.');
    } finally {
      setLoadingState(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Triggers grid */}
      <div>
        <h3 className="text-sm font-semibold text-neutral-300 mb-4 uppercase tracking-wide">
          Manual Triggers
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TRIGGERS.map((t) => (
            <button
              key={t.path}
              onClick={() => runTrigger(t.path, t.label)}
              disabled={running !== null}
              className={`flex items-center justify-between rounded-xl border border-neutral-700 bg-neutral-800/60 px-4 py-3.5 text-left transition-all hover:border-neutral-500 hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex items-center gap-2.5">
                {running === t.path ? (
                  <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
                ) : (
                  <Play className={`h-4 w-4 ${t.color}`} />
                )}
                <span className="text-sm font-medium text-neutral-200">{t.label}</span>
              </div>
              <span className="text-xs text-neutral-500 font-mono truncate ml-2 hidden sm:block">
                {t.path}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Separator className="bg-neutral-800" />

      {/* Daily state management */}
      <div>
        <h3 className="text-sm font-semibold text-neutral-300 mb-4 uppercase tracking-wide">
          Daily Update State
        </h3>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={loadState}
            disabled={loadingState}
            className="border-neutral-700 bg-neutral-800 text-neutral-200 hover:bg-neutral-700"
          >
            {loadingState ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            View Current State
          </Button>
          <Button
            variant="outline"
            onClick={() => setConfirmReset(true)}
            className="border-red-800/50 bg-red-950/30 text-red-400 hover:bg-red-950/60 hover:text-red-300"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset Daily State
          </Button>
        </div>
      </div>

      {/* State viewer */}
      {showState && stateData && (
        <div className="rounded-xl border border-neutral-700 bg-neutral-900 overflow-hidden">
          <button
            onClick={() => setShowState((v) => !v)}
            className="flex items-center gap-2 w-full px-4 py-3 text-sm font-medium text-neutral-300 hover:bg-neutral-800/50 transition-colors"
          >
            {showState ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            Current State
            <Badge variant="secondary" className="ml-auto text-xs bg-neutral-700 text-neutral-300">
              {Array.isArray(stateData) ? `${stateData.length} records` : 'data'}
            </Badge>
          </button>
          <div className="border-t border-neutral-700">
            <pre className="p-4 text-xs text-neutral-300 overflow-auto max-h-96 font-mono">
              {JSON.stringify(stateData, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Output viewer */}
      {output && showOutput && (
        <div className="rounded-xl border border-neutral-700 bg-neutral-900 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-700">
            <span className="text-sm font-medium text-neutral-300">Response</span>
            <button onClick={() => setShowOutput(false)} className="text-neutral-500 hover:text-neutral-300 text-xs">
              Dismiss
            </button>
          </div>
          <pre className="p-4 text-xs text-neutral-300 overflow-auto max-h-96 font-mono">{output}</pre>
        </div>
      )}

      {/* Confirm reset dialog */}
      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent className="bg-neutral-900 border-neutral-700 text-white">
          <DialogHeader>
            <DialogTitle className="text-white">Reset Daily State?</DialogTitle>
            <DialogDescription className="text-neutral-400">
              This will clear all streak data and message tracking for all users. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmReset(false)}
              className="border-neutral-700 text-neutral-300"
            >
              Cancel
            </Button>
            <Button
              onClick={doReset}
              disabled={resetting}
              className="bg-red-600 hover:bg-red-500 text-white"
            >
              {resetting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RotateCcw className="mr-2 h-4 w-4" />}
              Yes, Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
