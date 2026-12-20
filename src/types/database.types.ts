export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string | null
          entity: string
          entity_id: string | null
          id: string
          ip_address: string | null
          new_value: string | null
          old_value: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          entity: string
          entity_id?: string | null
          id?: string
          ip_address?: string | null
          new_value?: string | null
          old_value?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          entity?: string
          entity_id?: string | null
          id?: string
          ip_address?: string | null
          new_value?: string | null
          old_value?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_ibfk_1"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      badges: {
        Row: {
          created_at: string | null
          icon: string | null
          id: string
          nama: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          icon?: string | null
          id?: string
          nama: string
        }
        Update: {
          created_at?: string | null
          icon?: string | null
          id?: string
          nama?: string
        }
        Relationships: []
      }
      campuses: {
        Row: {
          alamat: string | null
          created_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          kode: string
          nama: string
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          alamat?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          kode: string
          nama: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          alamat?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          kode?: string
          nama?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      feedback: {
        Row: {
          catatan: string
          created_at: string | null
          guru_id: string
          id: string
          status: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          catatan: string
          created_at?: string | null
          guru_id: string
          id?: string
          status?: string
          submission_id: string
        }
        Update: {
          catatan?: string
          created_at?: string | null
          guru_id?: string
          id?: string
          status?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_ibfk_1"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_ibfk_2"
            columns: ["guru_id"]
            isOneToOne: false
            referencedRelation: "guru"
            referencedColumns: ["id"]
          },
        ]
      }
      guru: {
        Row: {
          created_at: string | null
          gender: string | null
          id: string
          nip: string | null
          phone: string | null
          signature_drive_url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          gender?: string | null
          id?: string
          nip?: string | null
          phone?: string | null
          signature_drive_url?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          gender?: string | null
          id?: string
          nip?: string | null
          phone?: string | null
          signature_drive_url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guru_ibfk_1"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      guru_mapel_kelas: {
        Row: {
          created_at: string | null
          guru_id: string
          id: string
          kelas_id: string
          mapel_id: string
          semester_id: string
          tahun_ajaran_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          guru_id: string
          id?: string
          kelas_id: string
          mapel_id: string
          semester_id: string
          tahun_ajaran_id: string
        }
        Update: {
          created_at?: string | null
          guru_id?: string
          id?: string
          kelas_id?: string
          mapel_id?: string
          semester_id?: string
          tahun_ajaran_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guru_mapel_kelas_ibfk_1"
            columns: ["guru_id"]
            isOneToOne: false
            referencedRelation: "guru"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guru_mapel_kelas_ibfk_2"
            columns: ["kelas_id"]
            isOneToOne: false
            referencedRelation: "kelas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guru_mapel_kelas_ibfk_3"
            columns: ["mapel_id"]
            isOneToOne: false
            referencedRelation: "mata_pelajaran"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guru_mapel_kelas_ibfk_4"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semester"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guru_mapel_kelas_ibfk_4"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guru_mapel_kelas_ibfk_5"
            columns: ["tahun_ajaran_id"]
            isOneToOne: false
            referencedRelation: "tahun_ajaran"
            referencedColumns: ["id"]
          },
        ]
      }
      kelas: {
        Row: {
          campus_id: string
          created_at: string | null
          id: string
          is_active: boolean
          kapasitas: number
          kode: string | null
          nama: string
          ruangan: string | null
          semester_id: string | null
          tahun_ajaran_id: string
          tingkat: number
          updated_at: string | null
          wali_kelas_id: string | null
        }
        ComputedFields: never
        Insert: {
          campus_id: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          kapasitas?: number
          kode?: string | null
          nama: string
          ruangan?: string | null
          semester_id?: string | null
          tahun_ajaran_id: string
          tingkat: number
          updated_at?: string | null
          wali_kelas_id?: string | null
        }
        Update: {
          campus_id?: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          kapasitas?: number
          kode?: string | null
          nama?: string
          ruangan?: string | null
          semester_id?: string | null
          tahun_ajaran_id?: string
          tingkat?: number
          updated_at?: string | null
          wali_kelas_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_kelas_semester"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semester"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_kelas_semester"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kelas_ibfk_1"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kelas_ibfk_2"
            columns: ["tahun_ajaran_id"]
            isOneToOne: false
            referencedRelation: "tahun_ajaran"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kelas_ibfk_3"
            columns: ["wali_kelas_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      kelas_guru: {
        Row: {
          created_at: string | null
          id: string
          kelas_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          kelas_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          kelas_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_kelas_guru_kelas"
            columns: ["kelas_id"]
            isOneToOne: false
            referencedRelation: "kelas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_kelas_guru_user"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      kelas_siswa: {
        Row: {
          created_at: string | null
          id: string
          kelas_id: string
          status: string | null
          tahun_ajaran_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          kelas_id: string
          status?: string | null
          tahun_ajaran_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          kelas_id?: string
          status?: string | null
          tahun_ajaran_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_kelas_siswa_user"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kelas_siswa_ibfk_2"
            columns: ["kelas_id"]
            isOneToOne: false
            referencedRelation: "kelas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kelas_siswa_ibfk_3"
            columns: ["tahun_ajaran_id"]
            isOneToOne: false
            referencedRelation: "tahun_ajaran"
            referencedColumns: ["id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          attempt_count: number | null
          email: string
          id: string
          ip_address: string | null
          last_attempt: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number | null
          email: string
          id?: string
          ip_address?: string | null
          last_attempt?: string | null
        }
        Update: {
          attempt_count?: number | null
          email?: string
          id?: string
          ip_address?: string | null
          last_attempt?: string | null
        }
        Relationships: []
      }
      mata_pelajaran: {
        Row: {
          created_at: string | null
          deskripsi: string | null
          id: string
          kode: string
          nama: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          kode: string
          nama: string
        }
        Update: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          kode?: string
          nama?: string
        }
        Relationships: []
      }
      microbit_progress: {
        Row: {
          completed_at: string
          id: string
          materi_id: string
          siswa_nama: string
        }
        ComputedFields: never
        Insert: {
          completed_at: string
          id: string
          materi_id: string
          siswa_nama: string
        }
        Update: {
          completed_at?: string
          id?: string
          materi_id?: string
          siswa_nama?: string
        }
        Relationships: []
      }
      nilai_project: {
        Row: {
          created_at: string | null
          grade: string | null
          id: string
          nilai_akhir: number | null
          project_id: string
          published_at: string | null
          siswa_id: string
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          grade?: string | null
          id?: string
          nilai_akhir?: number | null
          project_id: string
          published_at?: string | null
          siswa_id: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          grade?: string | null
          id?: string
          nilai_akhir?: number | null
          project_id?: string
          published_at?: string | null
          siswa_id?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nilai_project_ibfk_1"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nilai_project_ibfk_2"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_queue: {
        Row: {
          attempts: number | null
          created_at: string | null
          id: string
          is_processed: boolean | null
          payload: string
          processed_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string | null
          id?: string
          is_processed?: boolean | null
          payload: string
          processed_at?: string | null
          user_id: string
        }
        Update: {
          attempts?: number | null
          created_at?: string | null
          id?: string
          is_processed?: boolean | null
          payload?: string
          processed_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_ibfk_1"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      parent_accounts: {
        Row: {
          created_at: string | null
          email: string
          id: string
          nama: string
          siswa_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          nama: string
          siswa_id: string
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          nama?: string
          siswa_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "parent_accounts_ibfk_1"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      password_resets: {
        Row: {
          created_at: string | null
          email: string
          expires_at: string
          id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          expires_at: string
          id?: string
          token: string
        }
        Update: {
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          token?: string
        }
        Relationships: []
      }
      penilaian: {
        Row: {
          catatan: string | null
          created_at: string | null
          guru_id: string
          id: string
          skor: number
          sub_indikator_id: string
          submission_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          catatan?: string | null
          created_at?: string | null
          guru_id: string
          id?: string
          skor: number
          sub_indikator_id: string
          submission_id: string
          updated_at?: string | null
        }
        Update: {
          catatan?: string | null
          created_at?: string | null
          guru_id?: string
          id?: string
          skor?: number
          sub_indikator_id?: string
          submission_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "penilaian_ibfk_1"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "penilaian_ibfk_2"
            columns: ["sub_indikator_id"]
            isOneToOne: false
            referencedRelation: "project_sub_indikator"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "penilaian_ibfk_3"
            columns: ["guru_id"]
            isOneToOne: false
            referencedRelation: "guru"
            referencedColumns: ["id"]
          },
        ]
      }
      progress_project: {
        Row: {
          campus_id: string
          completed_sub_indikator: number
          created_at: string | null
          id: string
          kelas_id: string
          last_assessment_at: string | null
          progress_percentage: number
          project_id: string
          siswa_id: string
          total_sub_indikator: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          campus_id: string
          completed_sub_indikator?: number
          created_at?: string | null
          id?: string
          kelas_id: string
          last_assessment_at?: string | null
          progress_percentage?: number
          project_id: string
          siswa_id: string
          total_sub_indikator?: number
          updated_at?: string | null
        }
        Update: {
          campus_id?: string
          completed_sub_indikator?: number
          created_at?: string | null
          id?: string
          kelas_id?: string
          last_assessment_at?: string | null
          progress_percentage?: number
          project_id?: string
          siswa_id?: string
          total_sub_indikator?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_progress_campus"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_progress_kelas"
            columns: ["kelas_id"]
            isOneToOne: false
            referencedRelation: "kelas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_progress_project"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_progress_siswa"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      project_indikator: {
        Row: {
          bobot: number
          deskripsi: string | null
          id: string
          nama: string
          project_id: string
          urutan: number
        }
        ComputedFields: never
        Insert: {
          bobot: number
          deskripsi?: string | null
          id?: string
          nama: string
          project_id: string
          urutan?: number
        }
        Update: {
          bobot?: number
          deskripsi?: string | null
          id?: string
          nama?: string
          project_id?: string
          urutan?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_indikator_ibfk_1"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_materi: {
        Row: {
          created_at: string
          deskripsi: string | null
          external_url: string | null
          file_url: string | null
          id: string
          indikator_id: string
          is_required: boolean
          judul: string
          konten: string | null
          tipe: string
          updated_at: string | null
          urutan: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deskripsi?: string | null
          external_url?: string | null
          file_url?: string | null
          id: string
          indikator_id: string
          is_required?: boolean
          judul: string
          konten?: string | null
          tipe?: string
          updated_at?: string | null
          urutan?: number
        }
        Update: {
          created_at?: string
          deskripsi?: string | null
          external_url?: string | null
          file_url?: string | null
          id?: string
          indikator_id?: string
          is_required?: boolean
          judul?: string
          konten?: string | null
          tipe?: string
          updated_at?: string | null
          urutan?: number
        }
        Relationships: []
      }
      project_materi_progress: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          last_seen_at: string | null
          materi_id: string
          opened_at: string
          siswa_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          id: string
          last_seen_at?: string | null
          materi_id: string
          opened_at?: string
          siswa_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          last_seen_at?: string | null
          materi_id?: string
          opened_at?: string
          siswa_id?: string
        }
        Relationships: []
      }
      project_siswa: {
        Row: {
          id: string
          joined_at: string | null
          project_id: string
          siswa_id: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string | null
          project_id: string
          siswa_id: string
          status?: string | null
        }
        Update: {
          id?: string
          joined_at?: string | null
          project_id?: string
          siswa_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_siswa_ibfk_1"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_siswa_ibfk_2"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      project_sub_indikator: {
        Row: {
          bobot: number
          deskripsi: string | null
          id: string
          indikator_id: string
          nama: string
          urutan: number
        }
        ComputedFields: never
        Insert: {
          bobot: number
          deskripsi?: string | null
          id?: string
          indikator_id: string
          nama: string
          urutan?: number
        }
        Update: {
          bobot?: number
          deskripsi?: string | null
          id?: string
          indikator_id?: string
          nama?: string
          urutan?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_sub_indikator_ibfk_1"
            columns: ["indikator_id"]
            isOneToOne: false
            referencedRelation: "project_indikator"
            referencedColumns: ["id"]
          },
        ]
      }
      project_templates: {
        Row: {
          created_at: string | null
          created_by: string | null
          deskripsi: string | null
          id: string
          nama: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          deskripsi?: string | null
          id?: string
          nama: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          deskripsi?: string | null
          id?: string
          nama?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_templates_ibfk_1"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "guru"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          campus_id: string
          created_at: string | null
          deskripsi: string | null
          flyer_url: string | null
          guru_id: string
          id: string
          jenis_project: string
          kelas_id: string
          kompetensi_siswa: string | null
          mapel_id: string
          nama: string
          published_at: string | null
          rubrik_id: string | null
          semester_id: string | null
          status: string | null
          tahun_ajaran_id: string
          tanggal_mulai: string
          tanggal_selesai: string
          teknologi: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          campus_id: string
          created_at?: string | null
          deskripsi?: string | null
          flyer_url?: string | null
          guru_id: string
          id?: string
          jenis_project?: string
          kelas_id: string
          kompetensi_siswa?: string | null
          mapel_id: string
          nama: string
          published_at?: string | null
          rubrik_id?: string | null
          semester_id?: string | null
          status?: string | null
          tahun_ajaran_id: string
          tanggal_mulai: string
          tanggal_selesai: string
          teknologi?: string | null
          updated_at?: string | null
        }
        Update: {
          campus_id?: string
          created_at?: string | null
          deskripsi?: string | null
          flyer_url?: string | null
          guru_id?: string
          id?: string
          jenis_project?: string
          kelas_id?: string
          kompetensi_siswa?: string | null
          mapel_id?: string
          nama?: string
          published_at?: string | null
          rubrik_id?: string | null
          semester_id?: string | null
          status?: string | null
          tahun_ajaran_id?: string
          tanggal_mulai?: string
          tanggal_selesai?: string
          teknologi?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_ibfk_1"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_ibfk_2"
            columns: ["guru_id"]
            isOneToOne: false
            referencedRelation: "guru"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_ibfk_3"
            columns: ["kelas_id"]
            isOneToOne: false
            referencedRelation: "kelas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_ibfk_4"
            columns: ["mapel_id"]
            isOneToOne: false
            referencedRelation: "mata_pelajaran"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_ibfk_5"
            columns: ["tahun_ajaran_id"]
            isOneToOne: false
            referencedRelation: "tahun_ajaran"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_ibfk_6"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semester"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_ibfk_6"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_ibfk_7"
            columns: ["rubrik_id"]
            isOneToOne: false
            referencedRelation: "rubrik_penilaian"
            referencedColumns: ["id"]
          },
        ]
      }
      rapor_catatan: {
        Row: {
          catatan: string
          created_at: string | null
          guru_id: string
          id: string
          semester_id: string
          siswa_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          catatan: string
          created_at?: string | null
          guru_id: string
          id?: string
          semester_id: string
          siswa_id: string
          updated_at?: string | null
        }
        Update: {
          catatan?: string
          created_at?: string | null
          guru_id?: string
          id?: string
          semester_id?: string
          siswa_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rapor_catatan_ibfk_1"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rapor_catatan_ibfk_2"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semester"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rapor_catatan_ibfk_2"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rapor_catatan_ibfk_3"
            columns: ["guru_id"]
            isOneToOne: false
            referencedRelation: "guru"
            referencedColumns: ["id"]
          },
        ]
      }
      rapor_indikator: {
        Row: {
          created_at: string | null
          deskripsi: string
          id: string
          kode: string
          material_id: string
          nilai_max: number | null
          updated_at: string | null
          urutan: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          deskripsi: string
          id?: string
          kode: string
          material_id: string
          nilai_max?: number | null
          updated_at?: string | null
          urutan?: number | null
        }
        Update: {
          created_at?: string | null
          deskripsi?: string
          id?: string
          kode?: string
          material_id?: string
          nilai_max?: number | null
          updated_at?: string | null
          urutan?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rapor_indikator_ibfk_1"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "rapor_materi"
            referencedColumns: ["id"]
          },
        ]
      }
      rapor_materi: {
        Row: {
          created_at: string | null
          id: string
          judul: string
          kode_rapor: string | null
          semester_id: string
          subject_id: string
          tingkat_kelas: number | null
          updated_at: string | null
          urutan: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          judul: string
          kode_rapor?: string | null
          semester_id: string
          subject_id: string
          tingkat_kelas?: number | null
          updated_at?: string | null
          urutan?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          judul?: string
          kode_rapor?: string | null
          semester_id?: string
          subject_id?: string
          tingkat_kelas?: number | null
          updated_at?: string | null
          urutan?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rapor_materi_ibfk_1"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "mata_pelajaran"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rapor_materi_ibfk_2"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semester"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rapor_materi_ibfk_2"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
        ]
      }
      rapor_nilai: {
        Row: {
          created_at: string | null
          id: string
          indicator_id: string
          nilai: number
          semester_id: string
          siswa_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          indicator_id: string
          nilai: number
          semester_id: string
          siswa_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          indicator_id?: string
          nilai?: number
          semester_id?: string
          siswa_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rapor_nilai_ibfk_1"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rapor_nilai_ibfk_2"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semester"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rapor_nilai_ibfk_2"
            columns: ["semester_id"]
            isOneToOne: false
            referencedRelation: "semesters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rapor_nilai_ibfk_3"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "rapor_indikator"
            referencedColumns: ["id"]
          },
        ]
      }
      report_snapshot: {
        Row: {
          campus_id: string
          generated_at: string | null
          id: string
          kelas_id: string | null
          nilai: number | null
          progress: number | null
          project_id: string | null
          siswa_id: string | null
          tahun_ajaran_id: string
        }
        ComputedFields: never
        Insert: {
          campus_id: string
          generated_at?: string | null
          id?: string
          kelas_id?: string | null
          nilai?: number | null
          progress?: number | null
          project_id?: string | null
          siswa_id?: string | null
          tahun_ajaran_id: string
        }
        Update: {
          campus_id?: string
          generated_at?: string | null
          id?: string
          kelas_id?: string | null
          nilai?: number | null
          progress?: number | null
          project_id?: string | null
          siswa_id?: string | null
          tahun_ajaran_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_snapshot_ibfk_1"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_snapshot_ibfk_2"
            columns: ["tahun_ajaran_id"]
            isOneToOne: false
            referencedRelation: "tahun_ajaran"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_snapshot_ibfk_3"
            columns: ["kelas_id"]
            isOneToOne: false
            referencedRelation: "kelas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_snapshot_ibfk_4"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_snapshot_ibfk_5"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      revision_requests: {
        Row: {
          catatan: string
          created_at: string | null
          deadline: string | null
          guru_id: string
          id: string
          is_resolved: boolean | null
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          catatan: string
          created_at?: string | null
          deadline?: string | null
          guru_id: string
          id?: string
          is_resolved?: boolean | null
          submission_id: string
        }
        Update: {
          catatan?: string
          created_at?: string | null
          deadline?: string | null
          guru_id?: string
          id?: string
          is_resolved?: boolean | null
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "revision_requests_ibfk_1"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revision_requests_ibfk_2"
            columns: ["guru_id"]
            isOneToOne: false
            referencedRelation: "guru"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          id: number
          nama: string
        }
        ComputedFields: never
        Insert: {
          id: number
          nama: string
        }
        Update: {
          id?: number
          nama?: string
        }
        Relationships: []
      }
      rubrik_detail: {
        Row: {
          deskripsi: string | null
          id: string
          label: string
          rubrik_id: string
          skor: number
        }
        ComputedFields: never
        Insert: {
          deskripsi?: string | null
          id?: string
          label: string
          rubrik_id: string
          skor: number
        }
        Update: {
          deskripsi?: string | null
          id?: string
          label?: string
          rubrik_id?: string
          skor?: number
        }
        Relationships: [
          {
            foreignKeyName: "rubrik_detail_ibfk_1"
            columns: ["rubrik_id"]
            isOneToOne: false
            referencedRelation: "rubrik_penilaian"
            referencedColumns: ["id"]
          },
        ]
      }
      rubrik_penilaian: {
        Row: {
          created_at: string | null
          deskripsi: string | null
          id: string
          nama: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          nama: string
        }
        Update: {
          created_at?: string | null
          deskripsi?: string | null
          id?: string
          nama?: string
        }
        Relationships: []
      }
      semester: {
        Row: {
          end_date: string
          id: string
          nama: string
          start_date: string
          tahun_ajaran_id: string
        }
        ComputedFields: never
        Insert: {
          end_date: string
          id?: string
          nama: string
          start_date: string
          tahun_ajaran_id: string
        }
        Update: {
          end_date?: string
          id?: string
          nama?: string
          start_date?: string
          tahun_ajaran_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "semester_ibfk_1"
            columns: ["tahun_ajaran_id"]
            isOneToOne: false
            referencedRelation: "tahun_ajaran"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          description: string | null
          id: string
          key_name: string
          updated_at: string | null
          value: string | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          key_name: string
          updated_at?: string | null
          value?: string | null
        }
        Update: {
          description?: string | null
          id?: string
          key_name?: string
          updated_at?: string | null
          value?: string | null
        }
        Relationships: []
      }
      siswa: {
        Row: {
          birth_date: string | null
          created_at: string | null
          gender: string | null
          id: string
          nis: string | null
          personal_website: string | null
          phone: string | null
          photo_url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          birth_date?: string | null
          created_at?: string | null
          gender?: string | null
          id?: string
          nis?: string | null
          personal_website?: string | null
          phone?: string | null
          photo_url?: string | null
          user_id: string
        }
        Update: {
          birth_date?: string | null
          created_at?: string | null
          gender?: string | null
          id?: string
          nis?: string | null
          personal_website?: string | null
          phone?: string | null
          photo_url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "siswa_ibfk_1"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      siswa_kompetisi: {
        Row: {
          created_at: string
          deskripsi: string | null
          id: string
          nama_lomba: string | null
          peringkat: string | null
          semester_id: string | null
          sertifikat_url: string | null
          siswa_id: string
          tanggal: string | null
          tingkat: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deskripsi?: string | null
          id: string
          nama_lomba?: string | null
          peringkat?: string | null
          semester_id?: string | null
          sertifikat_url?: string | null
          siswa_id: string
          tanggal?: string | null
          tingkat?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deskripsi?: string | null
          id?: string
          nama_lomba?: string | null
          peringkat?: string | null
          semester_id?: string | null
          sertifikat_url?: string | null
          siswa_id?: string
          tanggal?: string | null
          tingkat?: string
          updated_at?: string
        }
        Relationships: []
      }
      siswa_mengajar: {
        Row: {
          cerita_siswa: string | null
          created_at: string
          foto_1_url: string | null
          foto_2_url: string | null
          id: string
          jumlah_peserta: number | null
          lokasi: string | null
          semester_id: string | null
          siswa_id: string
          tanggal: string | null
          tema: string | null
          testimoni_peserta: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cerita_siswa?: string | null
          created_at?: string
          foto_1_url?: string | null
          foto_2_url?: string | null
          id: string
          jumlah_peserta?: number | null
          lokasi?: string | null
          semester_id?: string | null
          siswa_id: string
          tanggal?: string | null
          tema?: string | null
          testimoni_peserta?: string | null
          updated_at?: string
        }
        Update: {
          cerita_siswa?: string | null
          created_at?: string
          foto_1_url?: string | null
          foto_2_url?: string | null
          id?: string
          jumlah_peserta?: number | null
          lokasi?: string | null
          semester_id?: string | null
          siswa_id?: string
          tanggal?: string | null
          tema?: string | null
          testimoni_peserta?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      siswa_sertifikat: {
        Row: {
          created_at: string
          gambar_url: string | null
          id: string
          lingkup: string
          semester_id: string | null
          siswa_id: string
          tanggal: string | null
          tema: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gambar_url?: string | null
          id: string
          lingkup?: string
          semester_id?: string | null
          siswa_id: string
          tanggal?: string | null
          tema?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          gambar_url?: string | null
          id?: string
          lingkup?: string
          semester_id?: string | null
          siswa_id?: string
          tanggal?: string | null
          tema?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      student_badges: {
        Row: {
          awarded_at: string | null
          badge_id: string
          id: string
          siswa_id: string
        }
        ComputedFields: never
        Insert: {
          awarded_at?: string | null
          badge_id: string
          id?: string
          siswa_id: string
        }
        Update: {
          awarded_at?: string | null
          badge_id?: string
          id?: string
          siswa_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_badges_ibfk_1"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_badges_ibfk_2"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      submission_files: {
        Row: {
          deleted_at: string | null
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          mime_type: string | null
          original_name: string
          submission_id: string
          uploaded_at: string | null
        }
        ComputedFields: never
        Insert: {
          deleted_at?: string | null
          file_size?: number | null
          file_type: string
          file_url: string
          id?: string
          mime_type?: string | null
          original_name: string
          submission_id: string
          uploaded_at?: string | null
        }
        Update: {
          deleted_at?: string | null
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          mime_type?: string | null
          original_name?: string
          submission_id?: string
          uploaded_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "submission_files_ibfk_1"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          catatan_siswa: string | null
          created_at: string | null
          id: string
          project_id: string
          siswa_id: string
          status: string
          submitted_at: string | null
          updated_at: string | null
          versi: number
        }
        ComputedFields: never
        Insert: {
          catatan_siswa?: string | null
          created_at?: string | null
          id?: string
          project_id: string
          siswa_id: string
          status?: string
          submitted_at?: string | null
          updated_at?: string | null
          versi?: number
        }
        Update: {
          catatan_siswa?: string | null
          created_at?: string | null
          id?: string
          project_id?: string
          siswa_id?: string
          status?: string
          submitted_at?: string | null
          updated_at?: string | null
          versi?: number
        }
        Relationships: [
          {
            foreignKeyName: "submissions_ibfk_1"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_ibfk_2"
            columns: ["siswa_id"]
            isOneToOne: false
            referencedRelation: "siswa"
            referencedColumns: ["id"]
          },
        ]
      }
      tahun_ajaran: {
        Row: {
          created_at: string | null
          end_date: string
          id: string
          is_active: boolean | null
          nama: string
          start_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          end_date: string
          id?: string
          is_active?: boolean | null
          nama: string
          start_date: string
        }
        Update: {
          created_at?: string | null
          end_date?: string
          id?: string
          is_active?: boolean | null
          nama?: string
          start_date?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          ip_address: string | null
          is_active: boolean | null
          last_activity: string | null
          remember_token: string | null
          session_token: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          ip_address?: string | null
          is_active?: boolean | null
          last_activity?: string | null
          remember_token?: string | null
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          ip_address?: string | null
          is_active?: boolean | null
          last_activity?: string | null
          remember_token?: string | null
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_sessions_ibfk_1"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          avatar_url: string | null
          campus_id: string
          created_at: string | null
          email: string
          id: string
          is_active: boolean | null
          last_login: string | null
          nama: string
          onboarding_completed: boolean
          password_hash: string
          role_id: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          campus_id: string
          created_at?: string | null
          email: string
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          nama: string
          onboarding_completed?: boolean
          password_hash: string
          role_id: number
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          campus_id?: string
          created_at?: string | null
          email?: string
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          nama?: string
          onboarding_completed?: boolean
          password_hash?: string
          role_id?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_ibfk_1"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_ibfk_2"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      semesters: {
        Row: {
          end_date: string | null
          id: string | null
          nama: string | null
          start_date: string | null
          tahun_ajaran_id: string | null
        }
        ComputedFields: never
        Insert: {
          end_date?: string | null
          id?: string | null
          nama?: string | null
          start_date?: string | null
          tahun_ajaran_id?: string | null
        }
        Update: {
          end_date?: string | null
          id?: string | null
          nama?: string | null
          start_date?: string | null
          tahun_ajaran_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "semester_ibfk_1"
            columns: ["tahun_ajaran_id"]
            isOneToOne: false
            referencedRelation: "tahun_ajaran"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
