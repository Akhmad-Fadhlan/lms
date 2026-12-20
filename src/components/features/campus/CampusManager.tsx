'use client';

import * as React from 'react';
import { Building2, CheckCircle2, MapPin, Phone, Plus, Power, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { campusSchema } from '@/validators/schemas';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';

export interface CampusItem {
  readonly id: string;
  readonly kode: string;
  readonly nama: string;
  readonly alamat: string | null;
  readonly email: string | null;
  readonly phone: string | null;
  readonly is_active: boolean | null;
  readonly siswaCount: number;
  readonly kelasCount: number;
  readonly projectCount: number;
}

export function CampusManager({
  initialCampuses,
  canEdit,
}: {
  readonly initialCampuses: readonly CampusItem[];
  readonly canEdit: boolean;
}) {
  const [campuses, setCampuses] = React.useState<readonly CampusItem[]>(initialCampuses);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CampusItem | null>(null);
  const [kode, setKode] = React.useState('');
  const [nama, setNama] = React.useState('');
  const [alamat, setAlamat] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setKode('');
    setNama('');
    setAlamat('');
    setEmail('');
    setPhone('');
    setMessage(null);
    setModalOpen(true);
  };

  const openEdit = (item: CampusItem) => {
    setEditing(item);
    setKode(item.kode);
    setNama(item.nama);
    setAlamat(item.alamat ?? '');
    setEmail(item.email ?? '');
    setPhone(item.phone ?? '');
    setMessage(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const parsed = campusSchema.safeParse({ kode, nama, alamat, email, phone });
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? 'Input tidak valid');
      return;
    }

    setSaving(true);
    const supabase = createClient();
    if (editing) {
      const { error } = await supabase
        .from('campuses')
        .update(parsed.data)
        .eq('id', editing.id);
      if (error) {
        setMessage(error.message);
        setSaving(false);
        return;
      }
      setCampuses((prev) =>
        prev.map((c) => (c.id === editing.id ? { ...c, ...parsed.data } : c))
      );
    } else {
      const { data, error } = await supabase
        .from('campuses')
        .insert(parsed.data)
        .select('id, kode, nama, alamat, email, phone, is_active')
        .single();
      if (error || !data) {
        setMessage(error?.message ?? 'Gagal menambah kampus');
        setSaving(false);
        return;
      }
      setCampuses((prev) => [
        ...prev,
        { ...data, siswaCount: 0, kelasCount: 0, projectCount: 0 },
      ]);
    }
    setSaving(false);
    setModalOpen(false);
  };

  const toggleActive = async (item: CampusItem) => {
    const nextState = !(item.is_active ?? true);
    const supabase = createClient();
    const { error } = await supabase
      .from('campuses')
      .update({ is_active: nextState })
      .eq('id', item.id);
    if (!error) {
      setCampuses((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, is_active: nextState } : c))
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Master Data Institusi
          </p>
          <h1 className="font-display text-2xl font-extrabold">Manajemen Kampus</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Kelola cabang kampus SMP IDN Boarding School beserta statistik pembelajaran.
          </p>
        </div>
        {canEdit && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Tambah Kampus
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {campuses.map((c) => {
          const active = c.is_active !== false;
          return (
            <Card key={c.id} variant="clay" className="p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-2.5 min-w-0">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl clay-icon-emerald">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2 className="font-display text-base font-bold break-words">{c.nama}</h2>
                      <Badge tone="teal">{c.kode}</Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                      {c.alamat && (
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="break-words">{c.alamat}</span>
                        </span>
                      )}
                      {c.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 shrink-0" />
                          {c.phone}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Badge tone={active ? 'emerald' : 'slate'} className="shrink-0">
                  {active ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--bg-subtle)] p-3 text-center">
                <div>
                  <div className="font-mono-num text-lg font-extrabold">{c.siswaCount}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Siswa</div>
                </div>
                <div>
                  <div className="font-mono-num text-lg font-extrabold">{c.kelasCount}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Kelas</div>
                </div>
                <div>
                  <div className="font-mono-num text-lg font-extrabold text-emerald-600">
                    {c.projectCount}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Projects</div>
                </div>
              </div>

              {canEdit && (
                <div className="flex items-center justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(c)}>
                    Edit
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => toggleActive(c)}>
                    <Power className="h-3.5 w-3.5" />
                    {active ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/40 backdrop-blur-xs p-4"
          onClick={() => setModalOpen(false)}
        >
          <Card className="w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold">
                {editing ? 'Edit Kampus' : 'Tambah Kampus Baru'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="cursor-pointer">
                <X className="h-5 w-5 text-[var(--text-muted)]" />
              </button>
            </div>
            {message && (
              <div className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {message}
              </div>
            )}
            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold">Kode Kampus</label>
                <Input
                  value={kode}
                  onChange={(e) => setKode(e.target.value)}
                  placeholder="SOLO / JONGGOL"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Kampus</label>
                <Input
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="SMP IDN Solo"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Alamat</label>
                <Input value={alamat} onChange={(e) => setAlamat(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Email</label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Telepon</label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  <CheckCircle2 className="h-4 w-4" />
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
