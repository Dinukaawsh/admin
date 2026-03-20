'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { LogOut, RefreshCw, Bell } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { getAllData } from '@/lib/api';
import ComposeTab from '@/components/tabs/ComposeTab';
import DashboardTab from '@/components/tabs/DashboardTab';
import SettingsTab from '@/components/tabs/SettingsTab';

interface User { id: string; name: string }
interface Role { id: string; name: string }

interface AppData {
  techUserIds: string;
  marketingUserIds: string;
  allUserIds: string;
  roles: Role[];
  reminderMessages: string;
  missingMessages: string;
  shameMessages: string;
  leaveMap: string;
}

function parseAllUsers(raw: string): User[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((entry) => {
      const [id, ...rest] = entry.split(':');
      return { id: id.trim(), name: rest.join(':').trim() || id.trim() };
    });
}

export default function DashboardPage() {
  const { token, logout } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const raw = await getAllData(token);

      // Parse all-users string from allUserIds field
      const allUsersRaw: string = raw.allUserIds ?? '';

      setData({
        techUserIds: (raw.tech ?? []).join(','),
        marketingUserIds: (raw.marketing ?? []).join(','),
        allUserIds: allUsersRaw,
        roles: raw.roles ?? [],
        reminderMessages: raw.reminderMessages ?? '',
        missingMessages: raw.missingMessages ?? '',
        shameMessages: raw.shameMessages ?? '',
        leaveMap: JSON.stringify(raw.leaveMap ?? {}, null, 2),
      });
    } catch {
      toast.error('Failed to load data from backend.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleLogout() {
    logout();
    router.replace('/');
  }

  function updateData(next: Partial<AppData>) {
    setData((d) => (d ? { ...d, ...next } : d));
  }

  if (loading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950">
        <div className="flex items-center gap-3 text-neutral-400">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span>Loading admin data…</span>
        </div>
      </div>
    );
  }

  const allUsers = parseAllUsers(data.allUserIds);

  return (
    <div className="min-h-screen bg-neutral-950">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-neutral-800 bg-neutral-950/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-600 p-1.5">
              <Bell className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-white text-sm tracking-tight">
              Twist Digital Notifications
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={loadData}
              className="text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-neutral-400 hover:text-red-400 hover:bg-neutral-800"
            >
              <LogOut className="mr-1.5 h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className="mx-auto max-w-7xl px-6 py-8">
        <Tabs defaultValue="compose" className="space-y-6">
          <TabsList className="bg-neutral-900 border border-neutral-800 p-1 h-auto gap-1">
            <TabsTrigger
              value="compose"
              className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white text-neutral-400 rounded-md px-5 py-2 text-sm font-medium transition-all"
            >
              Compose
            </TabsTrigger>
            <TabsTrigger
              value="dashboard"
              className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white text-neutral-400 rounded-md px-5 py-2 text-sm font-medium transition-all"
            >
              Dashboard
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white text-neutral-400 rounded-md px-5 py-2 text-sm font-medium transition-all"
            >
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="compose" className="mt-6">
            <ComposeTab allUsers={allUsers} roles={data.roles} />
          </TabsContent>

          <TabsContent value="dashboard" className="mt-6">
            <DashboardTab />
          </TabsContent>

          <TabsContent value="settings" className="mt-6">
            <SettingsTab data={data} onDataChange={updateData} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
