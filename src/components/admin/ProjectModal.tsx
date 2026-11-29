import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  Image as ImageIcon,
  Upload,
  Trash2,
  Link2,
  Tag,
  Star,
  ArrowDown10,
} from 'lucide-react';
import { GithubIcon } from './SocialIcons';
import type { ProjectItem } from '../../types/admin';

async function compressImageFile(file: File, maxWidth = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

interface ProjectModalProps {
  isOpen: boolean;
  projectToEdit: ProjectItem | null;
  onClose: () => void;
  onSave: (projectData: Partial<ProjectItem>) => Promise<void>;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  projectToEdit,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [demoUrl, setDemoUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [featured, setFeatured] = useState(false);
  const [weight, setWeight] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isManualSlug, setIsManualSlug] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (projectToEdit) {
      setTitle(projectToEdit.title || '');
      setSlug(projectToEdit.slug || '');
      setDescription(projectToEdit.description || '');
      setThumbnailUrl(projectToEdit.thumbnail_url || '');
      setTags(projectToEdit.tags || []);
      setDemoUrl(projectToEdit.demo_url || '');
      setGithubUrl(projectToEdit.github_url || '');
      setFeatured(!!projectToEdit.featured);
      setWeight(projectToEdit.weight ?? 1);
      setIsManualSlug(true);
    } else {
      setTitle('');
      setSlug('');
      setDescription('');
      setThumbnailUrl('');
      setTags(['React', 'TypeScript']);
      setDemoUrl('');
      setGithubUrl('');
      setFeatured(false);
      setWeight(1);
      setIsManualSlug(false);
    }
    setTagInput('');
  }, [projectToEdit, isOpen]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isManualSlug) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(generated);
    }
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Silakan pilih file gambar (PNG, JPG, WebP, dll.)');
      e.target.value = '';
      return;
    }
    try {
      const dataUrl = await compressImageFile(file);
      setThumbnailUrl(dataUrl);
    } catch (err: any) {
      alert(err.message || 'Gagal memproses gambar thumbnail');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Judul project wajib diisi');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSave({
        title: title.trim(),
        slug: slug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: description.trim(),
        thumbnail_url: thumbnailUrl.trim() || null,
        tags,
        demo_url: demoUrl.trim() || null,
        github_url: githubUrl.trim() || null,
        featured,
        weight: Number.isFinite(Number(weight)) ? Number(weight) : 1,
      });
      onClose();
    } catch (err: any) {
      console.error(err);
      alert('Gagal menyimpan project: ' + (err.message || 'Terjadi kesalahan'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className="relative bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-neutral-200 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-neutral-200/80 flex items-center justify-between bg-neutral-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-neutral-950 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-neutral-950">
                {projectToEdit ? 'Edit Proyek' : 'Tambah Proyek Baru'}
              </h3>
              <p className="text-xs text-neutral-500">
                Lengkapi rincian proyek untuk ditampilkan di website portofolio
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-950 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Title & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5">
                Nama Proyek <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Contoh: E-Commerce Dashboard"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5">
                URL Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setIsManualSlug(true);
                }}
                placeholder="ecommerce-dashboard"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-900 bg-white font-mono text-xs"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5">
              Deskripsi Proyek
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi singkat tentang fitur, tujuan, atau masalah yang diselesaikan dalam proyek ini..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-900 bg-white resize-y"
            />
          </div>

          {/* Thumbnail Photo (URL atau Upload — sama seperti BlogModal) */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-neutral-500" />
              Foto Thumbnail (Opsional — URL atau Upload)
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://images.unsplash.com/... atau upload foto"
                className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-900 bg-white"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadThumbnail}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold rounded-xl transition-colors shrink-0 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload
              </button>
            </div>
            {thumbnailUrl && (
              <div className="mt-2.5 relative rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-100 h-36">
                <img
                  src={thumbnailUrl}
                  alt="Preview thumbnail"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setThumbnailUrl('')}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-neutral-950/75 text-white hover:bg-red-600 transition-colors cursor-pointer"
                  title="Hapus foto thumbnail"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-neutral-500" />
              Teknologi / Tags
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Ketik tag lalu tekan Enter (misal: React, Supabase)"
                className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-900 bg-white"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                + Tambah
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 min-h-7">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-950 text-white text-xs font-medium"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-neutral-300 hover:text-white cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Links (Demo & GitHub) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-neutral-500" />
                URL Demo Live
              </label>
              <input
                type="text"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://myproject.com atau #"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <GithubIcon className="w-3.5 h-3.5 text-neutral-500" />
                URL Repository GitHub
              </label>
              <input
                type="text"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username/repo"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-900 bg-white"
              />
            </div>
          </div>

          {/* Extra Options: Featured & Weight */}
          <div className="pt-2 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-neutral-950 rounded border-neutral-300"
              />
              <span className="flex items-center gap-1.5 text-xs font-semibold text-neutral-800">
                <Star className={`w-4 h-4 ${featured ? 'fill-amber-400 text-amber-500' : 'text-neutral-400'}`} />
                Jadikan Proyek Unggulan (Featured)
              </span>
            </label>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-600 flex items-center gap-1">
                <ArrowDown10 className="w-3.5 h-3.5" />
                Urutan (Weight):
              </span>
              <input
                type="number"
                min="0"
                step="0.1"
                value={weight}
                onChange={(e) => {
                  const parsed = parseFloat(e.target.value);
                  setWeight(Number.isNaN(parsed) ? 0 : parsed);
                }}
                className="w-20 px-2.5 py-1.5 text-xs text-center rounded-lg border border-neutral-200 focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-neutral-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 text-xs sm:text-sm font-medium text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 text-xs sm:text-sm font-semibold text-white bg-neutral-950 hover:bg-neutral-800 rounded-full shadow-[0_10px_24px_rgba(0,0,0,0.14)] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Menyimpan...' : projectToEdit ? 'Simpan Perubahan' : 'Buat Proyek'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
