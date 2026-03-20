'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Save, Plus, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  saveChannelUsers,
  saveAllUsers,
  saveMessages,
  saveLeaveMap,
  saveRoles,
} from '@/lib/api';
import { useAuth } from '@/lib/auth';

interface User { id: string; name: string }
interface Role { id: string; name: string }

interface Props {
  data: {
    techUserIds: string;
    marketingUserIds: string;
    allUserIds: string;
    roles: Role[];
    reminderMessages: string;
    missingMessages: string;
    shameMessages: string;
    leaveMap: string;
  };
  onDataChange: (next: Partial<Props['data']>) => void;
}

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-4">
      <h3 className="text-sm font-semibold text-neutral-200 uppercase tracking-wide">{title}</h3>
      {description && <p className="mt-1 text-xs text-neutral-500">{description}</p>}
    </div>
  );
}

function SaveButton({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  return (
    <Button
      onClick={onClick}
      disabled={loading}
      size="sm"
      className="bg-indigo-600 hover:bg-indigo-500 text-white"
    >
      {loading ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <Save className="mr-2 h-3.5 w-3.5" />}
      Save
    </Button>
  );
}

export default function SettingsTab({ data, onDataChange }: Props) {
  const { token } = useAuth();

  // loading states
  const [savingTech, setSavingTech] = useState(false);
  const [savingMarketing, setSavingMarketing] = useState(false);
  const [savingAllUsers, setSavingAllUsers] = useState(false);
  const [savingMessages, setSavingMessages] = useState(false);
  const [savingLeaveMap, setSavingLeaveMap] = useState(false);
  const [savingRoles, setSavingRoles] = useState(false);

  // roles local state
  const [roles, setRoles] = useState<Role[]>(data.roles ?? []);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleId, setNewRoleId] = useState('');
  const [removeTarget, setRemoveTarget] = useState<Role | null>(null);

  async function saveTech() {
    setSavingTech(true);
    try {
      await saveChannelUsers(token, 'tech', data.techUserIds);
      toast.success('Tech channel users saved.');
    } catch { toast.error('Failed to save.'); }
    finally { setSavingTech(false); }
  }

  async function saveMarketing() {
    setSavingMarketing(true);
    try {
      await saveChannelUsers(token, 'marketing', data.marketingUserIds);
      toast.success('Marketing channel users saved.');
    } catch { toast.error('Failed to save.'); }
    finally { setSavingMarketing(false); }
  }

  async function doSaveAllUsers() {
    setSavingAllUsers(true);
    try {
      await saveAllUsers(token, data.allUserIds);
      toast.success('All-users list saved.');
    } catch { toast.error('Failed to save.'); }
    finally { setSavingAllUsers(false); }
  }

  async function doSaveMessages() {
    setSavingMessages(true);
    try {
      await saveMessages(token, data.reminderMessages, data.missingMessages, data.shameMessages);
      toast.success('Message templates saved.');
    } catch { toast.error('Failed to save.'); }
    finally { setSavingMessages(false); }
  }

  async function doSaveLeaveMap() {
    setSavingLeaveMap(true);
    try {
      const parsed = JSON.parse(data.leaveMap);
      await saveLeaveMap(token, parsed);
      toast.success('Leave map saved.');
    } catch (e) {
      if (e instanceof SyntaxError) toast.error('Invalid JSON in leave map.');
      else toast.error('Failed to save.');
    } finally { setSavingLeaveMap(false); }
  }

  function addRole() {
    if (!newRoleName.trim() || !newRoleId.trim()) {
      toast.error('Both role name and ID are required.');
      return;
    }
    setRoles((r) => [...r, { name: newRoleName.trim(), id: newRoleId.trim() }]);
    setNewRoleName('');
    setNewRoleId('');
  }

  async function doSaveRoles() {
    setSavingRoles(true);
    try {
      await saveRoles(token, roles);
      onDataChange({ roles });
      toast.success('Roles saved.');
    } catch { toast.error('Failed to save roles.'); }
    finally { setSavingRoles(false); }
  }

  function confirmRemoveRole(role: Role) {
    setRemoveTarget(role);
  }

  function doRemoveRole() {
    if (!removeTarget) return;
    setRoles((r) => r.filter((x) => x.id !== removeTarget.id));
    setRemoveTarget(null);
  }

  return (
    <div className="space-y-10">

      {/* ── Channel Users ── */}
      <div>
        <SectionHeader
          title="Channel Users"
          description="Comma-separated Discord user IDs for each daily update channel."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-neutral-300">Tech Channel User IDs</Label>
            <Textarea
              value={data.techUserIds}
              onChange={(e) => onDataChange({ techUserIds: e.target.value })}
              rows={4}
              className="bg-neutral-800 border-neutral-700 text-white text-xs font-mono placeholder:text-neutral-500 resize-none"
              placeholder="123456789,987654321"
            />
            <SaveButton onClick={saveTech} loading={savingTech} />
          </div>
          <div className="space-y-2">
            <Label className="text-neutral-300">Marketing Channel User IDs</Label>
            <Textarea
              value={data.marketingUserIds}
              onChange={(e) => onDataChange({ marketingUserIds: e.target.value })}
              rows={4}
              className="bg-neutral-800 border-neutral-700 text-white text-xs font-mono placeholder:text-neutral-500 resize-none"
              placeholder="123456789,987654321"
            />
            <SaveButton onClick={saveMarketing} loading={savingMarketing} />
          </div>
        </div>
      </div>

      <Separator className="bg-neutral-800" />

      {/* ── All Users ── */}
      <div>
        <SectionHeader
          title="All Users (for message composer)"
          description="Comma-separated user entries in format: DiscordID:DisplayName. Used for mention buttons in Compose tab."
        />
        <div className="space-y-2">
          <Textarea
            value={data.allUserIds}
            onChange={(e) => onDataChange({ allUserIds: e.target.value })}
            rows={5}
            className="bg-neutral-800 border-neutral-700 text-white text-xs font-mono placeholder:text-neutral-500 resize-none"
            placeholder="442257823527600129:Lochana,972751437702512791:Mufeez"
          />
          <SaveButton onClick={doSaveAllUsers} loading={savingAllUsers} />
        </div>
      </div>

      <Separator className="bg-neutral-800" />

      {/* ── Roles ── */}
      <div>
        <SectionHeader
          title="Discord Roles"
          description="Manage roles available for mentions in the Compose tab."
        />
        <div className="rounded-xl border border-neutral-700 overflow-hidden mb-4">
          <Table>
            <TableHeader>
              <TableRow className="border-neutral-700 hover:bg-transparent">
                <TableHead className="text-neutral-400">Role Name</TableHead>
                <TableHead className="text-neutral-400 font-mono">Role ID</TableHead>
                <TableHead className="w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-neutral-500 text-center py-6">
                    No roles saved yet.
                  </TableCell>
                </TableRow>
              ) : (
                roles.map((r) => (
                  <TableRow key={r.id} className="border-neutral-800 hover:bg-neutral-800/40">
                    <TableCell className="text-neutral-200 font-medium">
                      <Badge variant="secondary" className="bg-purple-600/20 text-purple-300 border-purple-600/30">
                        @{r.name}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-neutral-400 font-mono text-xs">{r.id}</TableCell>
                    <TableCell>
                      <button
                        onClick={() => confirmRemoveRole(r)}
                        className="text-neutral-600 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Add role */}
        <div className="flex gap-2 items-end">
          <div className="flex-1 space-y-1">
            <Label className="text-xs text-neutral-400">Role Name</Label>
            <Input
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="e.g. dev team"
              className="bg-neutral-800 border-neutral-700 text-white placeholder:text-neutral-500"
            />
          </div>
          <div className="flex-1 space-y-1">
            <Label className="text-xs text-neutral-400">Role ID</Label>
            <Input
              value={newRoleId}
              onChange={(e) => setNewRoleId(e.target.value)}
              placeholder="e.g. 1302204164037804133"
              className="bg-neutral-800 border-neutral-700 text-white placeholder:text-neutral-500 font-mono"
            />
          </div>
          <Button
            onClick={addRole}
            variant="outline"
            className="border-neutral-700 text-neutral-300 hover:bg-neutral-700"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-3">
          <SaveButton onClick={doSaveRoles} loading={savingRoles} />
        </div>
      </div>

      <Separator className="bg-neutral-800" />

      {/* ── Message Templates ── */}
      <div>
        <SectionHeader
          title="Message Templates"
          description="Pipe-separated ( | ) templates. One is picked randomly each day (Mon–Fri cycle). Use {mentions} as placeholder."
        />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            <Label className="text-neutral-300">
              Reminder Messages
              <span className="ml-2 text-xs text-neutral-500">(10 AM)</span>
            </Label>
            <Textarea
              value={data.reminderMessages}
              onChange={(e) => onDataChange({ reminderMessages: e.target.value })}
              rows={7}
              className="bg-neutral-800 border-neutral-700 text-white text-xs placeholder:text-neutral-500 resize-none"
              placeholder="Template 1|Template 2|Template 3"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-neutral-300">
              Missing Update Messages
              <span className="ml-2 text-xs text-neutral-500">(noon)</span>
            </Label>
            <Textarea
              value={data.missingMessages}
              onChange={(e) => onDataChange({ missingMessages: e.target.value })}
              rows={7}
              className="bg-neutral-800 border-neutral-700 text-white text-xs placeholder:text-neutral-500 resize-none"
              placeholder="Template 1|Template 2|Template 3"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-neutral-300">
              Shame Messages
              <span className="ml-2 text-xs text-neutral-500">(3-day streak)</span>
            </Label>
            <Textarea
              value={data.shameMessages}
              onChange={(e) => onDataChange({ shameMessages: e.target.value })}
              rows={7}
              className="bg-neutral-800 border-neutral-700 text-white text-xs placeholder:text-neutral-500 resize-none"
              placeholder="Template 1|Template 2|Template 3"
            />
          </div>
        </div>
        <div className="mt-3">
          <SaveButton onClick={doSaveMessages} loading={savingMessages} />
        </div>
      </div>

      <Separator className="bg-neutral-800" />

      {/* ── Leave Map ── */}
      <div>
        <SectionHeader
          title="Leave Map (ClickUp → Discord)"
          description='JSON object mapping ClickUp display names to Discord user IDs. E.g. {"Mufeez Mujassir": "972751437702512791"}'
        />
        <Textarea
          value={data.leaveMap}
          onChange={(e) => onDataChange({ leaveMap: e.target.value })}
          rows={12}
          className="bg-neutral-800 border-neutral-700 text-white text-xs font-mono placeholder:text-neutral-500 resize-none"
          placeholder='{"Name": "DiscordID"}'
        />
        <div className="mt-3">
          <SaveButton onClick={doSaveLeaveMap} loading={savingLeaveMap} />
        </div>
      </div>

      {/* Confirm remove role dialog */}
      <Dialog open={!!removeTarget} onOpenChange={(o) => !o && setRemoveTarget(null)}>
        <DialogContent className="bg-neutral-900 border-neutral-700 text-white">
          <DialogHeader>
            <DialogTitle className="text-white">Remove Role?</DialogTitle>
            <DialogDescription className="text-neutral-400">
              Remove <span className="text-purple-300 font-medium">@{removeTarget?.name}</span> from the roles list?
              Don&apos;t forget to click Save after.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveTarget(null)} className="border-neutral-700 text-neutral-300">
              Cancel
            </Button>
            <Button onClick={doRemoveRole} className="bg-red-600 hover:bg-red-500 text-white">
              <Trash2 className="mr-2 h-4 w-4" /> Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
