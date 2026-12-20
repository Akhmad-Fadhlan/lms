'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Camera, KeyRound, Save, UserCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { compressImageToWebP } from '@/lib/media-compress';
import { Avatar, Badge, Button, Card, Input } from '@/components/ui/primitives';
import { cn, getRoleLabel } from '@/lib/utils';

interface ProfileManagerProps {
  readonly userId: string;
  readonly role: string;
  readonly campusName: string;
  readonly initialNama: string;
  readonly email: string;
  readonly initialAvatar: string | null;
  readonly siswaId: string | null;
  readonly initialPhone: string;
  readonly initialWebsite: string;
}

export function ProfileManager({
  userId,
  role,
  campusName,
  initialNama,
  email,
  initialAvatar,
  siswaId,
  initialPhone,
  initialWebsite,
}: ProfileManagerProps) {
  const router = useRouter();
  const [nama, setNama] = React.useState(initialNama);
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(initialAvatar);
  const [phone, setPhone] = React.useState(initialPhone);
  const [website, setWebsite] = React.useState(initialWebsite);
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [savingPass, setSavingPass] = React.useState(false);
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
  const [notice, setNotice] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setNotice(null);

    try {
      const supabase = createClient();
      const webp = await compressImageToWebP(file, {
        maxWidth: 512,
        maxHeight: 512,
        quality: 0.82,
      });

      const storagePath = `${userId}/avatar_${Date.now()}.webp`;
      const { error: uploadErr } = await supabase.storage
        .from('avatars')
        .upload(storagePath, webp, {
          contentType: 'image/webp',
          upsert: true,
        });
      if (uploadErr) throw uploadErr;

      const { data: pub } = supabase.storage.from('avatars').getPublicUrl(storagePath);

      await supabase.from('users').update({ avatar_url: pub.publicUrl }).eq('id', userId);
      if (siswaId) {
        await supabase.from('siswa').update({ photo_url: pub.publicUrl }).eq('id', siswaId);
      }

      setAvatarUrl(pub.publicUrl);
      setNotice({ type: 'ok', text: 'Foto profil diperbarui dan dioptimasi ke WebP.' });
      router.refresh();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengunggah foto profil.',
      });
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setNotice(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('users')
        .update({ nama: nama.trim() })
        .eq('id', userId);
      if (error) throw error;

      if (siswaId) {
        await supabase
          .from('siswa')
          .update({
            phone: phone.trim() || null,
            personal_website: website.trim() || null,
          })
          .eq('id', siswaId);
      }

      setNotice({ type: 'ok', text: 'Informasi profil berhasil diperbarui.' });
      router.refresh();
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal memperbarui profil.',
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (newPassword.length < 6) {
      setNotice({ type: 'err', text: 'Password baru minimal 6 karakter.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice({ type: 'err', text: 'Konfirmasi password tidak cocok.' });
      return;
    }

    setSavingPass(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setNewPassword('');
      setConfirmPassword('');
      setNotice({ type: 'ok', text: 'Password akun berhasil diperbarui.' });
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengganti password.',
      });
    } finally {
      setSavingPass(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
          Profil & Keamanan Akun
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Kelola identitas akun, foto profil WebP, dan kata sandi Anda.
        </p>
      </div>

      {notice && (
        <div
          className={cn(
            'rounded-xl px-4 py-3 text-xs font-semibold',
            notice.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200'
              : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-200'
          )}
        >
          {notice.text}
        </div>
      )}

      <Card className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={nama} src={avatarUrl} size="lg" />
          <div>
            <h2 className="text-lg font-extrabold text-[var(--text-primary)]">{nama}</h2>
            <p className="text-xs text-[var(--text-muted)]">{email}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <Badge tone="emerald">{getRoleLabel(role)}</Badge>
              <Badge tone="teal">{campusName}</Badge>
            </div>
          </div>
        </div>
        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          <Camera className="h-4 w-4" />
          {uploadingAvatar ? 'Mengunggah...' : 'Ganti Foto Profil'}
          <input
            type="file"
            accept="image/*"
            disabled={uploadingAvatar}
            onChange={handleAvatarUpload}
            className="hidden"
          />
        </label>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <UserCheck className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Data Pribadi</h3>
          </div>
          <form onSubmit={handleSaveProfile} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-secondary)]">
                Nama Lengkap
              </label>
              <Input
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-secondary)]">Email</label>
              <Input value={email} disabled />
            </div>
            {siswaId && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[var(--text-secondary)]">
                    Nomor Telepon
                  </label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[var(--text-secondary)]">
                    Website / Portofolio Pribadi
                  </label>
                  <Input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
              </>
            )}
            <Button type="submit" disabled={savingProfile} className="w-full">
              <Save className="h-4 w-4" />
              {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </form>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="h-4 w-4 text-teal-600" />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Ubah Kata Sandi
            </h3>
          </div>
          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-secondary)]">
                Password Baru
              </label>
              <Input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-secondary)]">
                Konfirmasi Password Baru
              </label>
              <Input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
              />
            </div>
            <Button type="submit" variant="teal" disabled={savingPass} className="w-full">
              <KeyRound className="h-4 w-4" />
              {savingPass ? 'Memperbarui...' : 'Perbarui Password'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
