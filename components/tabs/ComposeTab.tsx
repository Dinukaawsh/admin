'use client';

import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { Send, Image as ImageIcon, X, Bold, Italic, Code, AtSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { postMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';

const CHANNEL_OPTIONS = [
  { key: 'tech', label: '#tech-daily-updates' },
  { key: 'marketing', label: '#marketing-daily-updates' },
  { key: 'general', label: '#general' },
  { key: 'tools', label: '#tools' },
];

interface User {
  id: string;
  name: string;
}
interface Role {
  id: string;
  name: string;
}

interface Props {
  allUsers: User[];
  roles: Role[];
}

function wrapSelection(
  textarea: HTMLTextAreaElement,
  wrap: string,
  setter: (v: string) => void,
) {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const val = textarea.value;
  const selected = val.slice(start, end) || 'text';
  setter(val.slice(0, start) + wrap + selected + wrap + val.slice(end));
}

export default function ComposeTab({ allUsers, roles }: Props) {
  const { token } = useAuth();
  const [channel, setChannel] = useState('general');
  const [content, setContent] = useState('');
  const [gifUrl, setGifUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function insertMention(id: string) {
    setContent((c) => c + `<@${id}> `);
    textareaRef.current?.focus();
  }

  function insertRoleMention(id: string) {
    setContent((c) => c + `<@&${id}> `);
    textareaRef.current?.focus();
  }

  function formatBold() {
    if (!textareaRef.current) return;
    wrapSelection(textareaRef.current, '**', setContent);
  }
  function formatItalic() {
    if (!textareaRef.current) return;
    wrapSelection(textareaRef.current, '_', setContent);
  }
  function formatCode() {
    if (!textareaRef.current) return;
    wrapSelection(textareaRef.current, '`', setContent);
  }
  function insertQuote() {
    setContent((c) => c + '\n> ');
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    if (f) {
      const url = URL.createObjectURL(f);
      setPreview(url);
    } else {
      setPreview(null);
    }
  }

  function removeFile() {
    setFile(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function handleSend() {
    if (!content.trim() && !file) {
      toast.error('Message content is required.');
      return;
    }
    setSending(true);
    try {
      const result = await postMessage(token, channel, content, gifUrl || undefined, file ?? undefined);
      if (result?.success !== false) {
        toast.success('Message posted to Discord!');
        setContent('');
        setGifUrl('');
        removeFile();
      } else {
        toast.error(result?.message ?? 'Failed to post message.');
      }
    } catch (e) {
      toast.error('Request failed. Check your connection.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left: composer */}
      <div className="lg:col-span-2 space-y-4">
        {/* Channel */}
        <div>
          <Label className="text-neutral-300 mb-1.5 block">Channel</Label>
          <Select value={channel} onValueChange={setChannel}>
            <SelectTrigger className="bg-neutral-800 border-neutral-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-neutral-800 border-neutral-700">
              {CHANNEL_OPTIONS.map((c) => (
                <SelectItem key={c.key} value={c.key} className="text-neutral-100 focus:bg-neutral-700">
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Format toolbar */}
        <div className="flex items-center gap-1">
          <button
            onClick={formatBold}
            title="Bold"
            className="rounded px-2 py-1 text-xs font-bold text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            onClick={formatItalic}
            title="Italic"
            className="rounded px-2 py-1 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            onClick={formatCode}
            title="Inline code"
            className="rounded px-2 py-1 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <Code className="h-4 w-4" />
          </button>
          <button
            onClick={insertQuote}
            title="Blockquote"
            className="rounded px-2 py-1 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors text-sm font-mono"
          >
            &gt;_
          </button>
        </div>

        {/* Message */}
        <div>
          <Label className="text-neutral-300 mb-1.5 block">Message</Label>
          <Textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your message here… supports Discord markdown (** bold **, _ italic _, ` code `)"
            rows={6}
            className="bg-neutral-800 border-neutral-700 text-white placeholder:text-neutral-500 resize-none"
          />
        </div>

        {/* GIF URL */}
        <div>
          <Label className="text-neutral-300 mb-1.5 block">GIF / Image URL (optional)</Label>
          <Input
            value={gifUrl}
            onChange={(e) => setGifUrl(e.target.value)}
            placeholder="https://media.giphy.com/…"
            className="bg-neutral-800 border-neutral-700 text-white placeholder:text-neutral-500"
          />
        </div>

        {/* File upload */}
        <div>
          <Label className="text-neutral-300 mb-1.5 block">Upload Image from Device (optional)</Label>
          <div className="flex items-center gap-3">
            <label className="cursor-pointer flex items-center gap-2 rounded-lg border border-dashed border-neutral-600 px-4 py-2.5 text-sm text-neutral-400 hover:border-neutral-400 hover:text-neutral-200 transition-colors">
              <ImageIcon className="h-4 w-4" />
              {file ? file.name : 'Choose file…'}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {file && (
              <button onClick={removeFile} className="text-neutral-500 hover:text-red-400">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          {preview && (
            <img src={preview} alt="preview" className="mt-2 max-h-32 rounded-lg object-contain border border-neutral-700" />
          )}
        </div>

        {/* Send */}
        <Button
          onClick={handleSend}
          disabled={sending}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
        >
          <Send className="mr-2 h-4 w-4" />
          {sending ? 'Posting…' : 'Post to Discord'}
        </Button>
      </div>

      {/* Right: mentions */}
      <div className="space-y-5">
        {/* User mentions */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <AtSign className="h-4 w-4 text-indigo-400" />
            <span className="text-sm font-semibold text-neutral-200">Mention Users</span>
          </div>
          {allUsers.length === 0 ? (
            <p className="text-xs text-neutral-500">No users saved. Add them in Settings → All Users.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {allUsers.map((u) => (
                <button
                  key={u.id}
                  onClick={() => insertMention(u.id)}
                  title={`Insert <@${u.id}>`}
                  className="rounded-full bg-neutral-800 border border-neutral-700 px-3 py-1 text-xs text-neutral-200 hover:bg-indigo-600 hover:border-indigo-500 hover:text-white transition-colors"
                >
                  @{u.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <Separator className="bg-neutral-800" />

        {/* Role mentions */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="secondary" className="text-xs bg-purple-600/20 text-purple-300 border-purple-600/30">Roles</Badge>
          </div>
          {roles.length === 0 ? (
            <p className="text-xs text-neutral-500">No roles saved. Add them in Settings → Roles.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {roles.map((r) => (
                <button
                  key={r.id}
                  onClick={() => insertRoleMention(r.id)}
                  title={`Insert <@&${r.id}>`}
                  className="rounded-full bg-neutral-800 border border-purple-800/50 px-3 py-1 text-xs text-purple-300 hover:bg-purple-600 hover:border-purple-500 hover:text-white transition-colors"
                >
                  @{r.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <Separator className="bg-neutral-800" />

        {/* Preview */}
        <div>
          <p className="text-xs font-medium text-neutral-400 mb-2">Discord preview</p>
          <div className="rounded-lg bg-neutral-800/50 border border-neutral-700 p-3 min-h-[60px] text-sm text-neutral-300 whitespace-pre-wrap break-words">
            {content || <span className="text-neutral-600">Message preview…</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
