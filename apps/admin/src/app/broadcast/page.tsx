'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Send, Users, Globe, Clock } from 'lucide-react';
import { broadcastApi } from '@/lib/api';
import { Header } from '@/components/layout/header';
import { toast } from 'sonner';

export default function BroadcastPage() {
  const [message, setMessage] = useState('');
  const [locale, setLocale] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const mutation = useMutation({
    mutationFn: () =>
      broadcastApi.send({
        body: message,
        locale: locale || undefined,
        targetRole: targetRole || undefined,
        scheduledAt: scheduledAt || undefined,
      }),
    onSuccess: (data: unknown) => {
      const count = (data as { data: { count?: number } } | undefined)?.data?.count ?? 0;
      toast.success(`Broadcast queued for ${count} users`);
      setMessage('');
      setShowConfirm(false);
    },
    onError: () => toast.error('Failed to send broadcast'),
  });

  return (
    <div className="flex flex-col h-full">
      <Header title="Broadcast" subtitle="Send messages to all or filtered users" />

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl space-y-6">
          {/* Message */}
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Send className="h-4 w-4" />
              Message
            </h3>
            <textarea
              className="w-full rounded-lg border border-input bg-background p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring min-h-32"
              placeholder="Write your message... (HTML supported: <b>bold</b>, <i>italic</i>, <a href=''>link</a>)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
            />
            <p className="text-xs text-muted-foreground">{message.length} characters</p>
          </div>

          {/* Targeting */}
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Users className="h-4 w-4" />
              Target Audience
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Language</label>
                <select
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  value={locale}
                  onChange={(e) => setLocale(e.target.value)}
                >
                  <option value="">All languages</option>
                  <option value="uz">🇺🇿 Uzbek</option>
                  <option value="ru">🇷🇺 Russian</option>
                  <option value="en">🇬🇧 English</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Role</label>
                <select
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                >
                  <option value="">All users</option>
                  <option value="USER">Regular users</option>
                  <option value="MODERATOR">Moderators</option>
                  <option value="ADMIN">Admins</option>
                </select>
              </div>
            </div>
          </div>

          {/* Schedule */}
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Schedule (optional)
            </h3>
            <input
              type="datetime-local"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to send immediately
            </p>
          </div>

          {/* Send button */}
          {!showConfirm ? (
            <button
              onClick={() => {
                if (!message.trim()) {
                  toast.error('Message cannot be empty');
                  return;
                }
                setShowConfirm(true);
              }}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Send className="mr-2 inline h-4 w-4" />
              Prepare Broadcast
            </button>
          ) : (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-3">
              <p className="text-sm font-medium">
                ⚠️ Are you sure you want to broadcast to{' '}
                {locale ? `${locale.toUpperCase()} speakers` : 'ALL users'}?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => mutation.mutate()}
                  disabled={mutation.isPending}
                  className="flex-1 rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 transition-colors disabled:opacity-50"
                >
                  {mutation.isPending ? 'Sending...' : 'Confirm Send'}
                </button>
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
