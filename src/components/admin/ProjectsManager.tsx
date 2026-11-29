import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Star, 
  LayoutGrid, 
  Table as TableIcon, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  Layers,
  ArrowUpDown
} from 'lucide-react';
import { GithubIcon } from './SocialIcons';
import type { ProjectItem } from '../../types/admin';

interface ProjectsManagerProps {
  projects: ProjectItem[];
  onOpenAddModal: () => void;
  onOpenEditModal: (project: ProjectItem) => void;
  onDeleteProject: (id: string, title: string) => void;
  onToggleFeatured: (project: ProjectItem) => void;
}

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({
  projects,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteProject,
  onToggleFeatured,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'featured' | 'standard'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Filter projects based on search and featured filter
  const filteredProjects = projects.filter((proj) => {
    const matchesSearch = 
      proj.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proj.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (proj.description && proj.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (proj.tags && proj.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase())));

    if (!matchesSearch) return false;

    if (filterType === 'featured') return proj.featured;
    if (filterType === 'standard') return !proj.featured;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Filter & Action Bar */}
      <div className="bg-white/90 backdrop-blur-xl p-4 sm:p-5 rounded-3xl border border-neutral-200/90 shadow-[0_6px_24px_rgba(0,0,0,0.03)] flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari berdasarkan judul, tag, atau deskripsi..."
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-full border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:border-neutral-900 bg-neutral-50/70 hover:bg-white focus:bg-white transition-all"
          />
        </div>

        {/* Filters & View Switchers */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filters */}
          <div className="inline-flex p-1 rounded-full bg-neutral-100/90 border border-neutral-200/80 text-xs font-medium">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-white text-neutral-950 shadow-xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Semua ({projects.length})
            </button>
            <button
              onClick={() => setFilterType('featured')}
              className={`px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1 cursor-pointer ${
                filterType === 'featured'
                  ? 'bg-white text-neutral-950 shadow-xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
              Featured
            </button>
            <button
              onClick={() => setFilterType('standard')}
              className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                filterType === 'standard'
                  ? 'bg-white text-neutral-950 shadow-xs font-semibold'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Reguler
            </button>
          </div>

          {/* View Mode Toggle */}
          <div className="inline-flex p-1 rounded-full bg-neutral-100/90 border border-neutral-200/80">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-full transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-neutral-950 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
              title="Tampilan Grid Card"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-full transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-neutral-950 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-900'
              }`}
              title="Tampilan Tabel"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>

          {/* New Project Button */}
          <button
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold shadow-[0_10px_24px_rgba(0,0,0,0.12)] transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Proyek</span>
          </button>
        </div>
      </div>

      {/* Projects List View */}
      {filteredProjects.length === 0 ? (
        <div className="bg-neutral-50/70 rounded-3xl border border-neutral-200/90 p-12 text-center">
          <Layers className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-neutral-900">
            {searchTerm ? 'Tidak ada proyek yang sesuai' : 'Belum ada proyek portofolio'}
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1 max-w-sm mx-auto">
            {searchTerm
              ? `Tidak ditemukan proyek dengan kata kunci "${searchTerm}". Silakan periksa kembali filter Anda.`
              : 'Tambahkan karya proyek pertama Anda untuk mulai memamerkan hasil karya ke dunia.'}
          </p>
          {!searchTerm && (
            <button
              onClick={onOpenAddModal}
              className="mt-4 px-5 py-2.5 bg-neutral-950 text-white text-xs font-semibold rounded-full hover:bg-neutral-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah Proyek Sekarang
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-neutral-50/75 hover:bg-white rounded-3xl border border-neutral-200/90 hover:border-neutral-400 shadow-[0_6px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_16px_38px_rgba(0,0,0,0.08)] transition-all overflow-hidden flex flex-col group"
            >
              {/* Card Image Header */}
              <div className="relative aspect-video bg-neutral-100 overflow-hidden border-b border-neutral-100">
                {project.thumbnail_url ? (
                  <img
                    src={project.thumbnail_url}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400 bg-neutral-100">
                    <Layers className="w-8 h-8 opacity-40 mb-1" />
                    <span className="text-[11px] font-mono">No Thumbnail</span>
                  </div>
                )}

                {/* Featured Badge Toggle */}
                <button
                  onClick={() => onToggleFeatured(project)}
                  className={`absolute top-3 right-3 p-1.5 rounded-full backdrop-blur-md transition-all shadow-sm cursor-pointer ${
                    project.featured
                      ? 'bg-neutral-950 text-amber-400 hover:scale-110'
                      : 'bg-white/85 text-neutral-400 hover:text-amber-500 hover:bg-white'
                  }`}
                  title={project.featured ? 'Featured Project (Klik untuk lepas)' : 'Klik untuk jadikan Featured'}
                >
                  <Star className={`w-4 h-4 ${project.featured ? 'fill-amber-400' : ''}`} />
                </button>

                {/* Weight badge */}
                {project.weight !== undefined && (
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-neutral-950/75 backdrop-blur-md text-white text-[10px] font-mono flex items-center gap-1">
                    <ArrowUpDown className="w-2.5 h-2.5" />
                    <span>w:{project.weight}</span>
                  </div>
                )}
              </div>

              {/* Card Content */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h4 className="font-bold text-neutral-950 text-base group-hover:text-neutral-700 transition-colors line-clamp-1">
                    {project.title}
                  </h4>
                  <p className="text-xs text-neutral-400 font-mono">
                    /{project.slug}
                  </p>
                  <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                    {project.description || 'Belum ada deskripsi yang ditambahkan untuk proyek ini.'}
                  </p>
                </div>

                {/* Tags */}
                {project.tags && project.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.tags.slice(0, 4).map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-white border border-neutral-200 text-neutral-700 px-2 py-0.5 rounded-md font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                    {project.tags.length > 4 && (
                      <span className="text-[10px] text-neutral-400 font-medium">
                        +{project.tags.length - 4}
                      </span>
                    )}
                  </div>
                )}

                {/* Card Actions */}
                <div className="pt-3 border-t border-neutral-200/70 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {project.demo_url && (
                      <a
                        href={project.demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-full text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 transition-colors"
                        title="Buka Demo"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-full text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100 transition-colors"
                        title="Buka GitHub"
                      >
                        <GithubIcon className="w-4 h-4" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenEditModal(project)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-950 bg-white hover:bg-neutral-100 border border-neutral-200 rounded-full transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => onDeleteProject(project.id, project.title)}
                      className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
                      title="Hapus Proyek"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white rounded-3xl border border-neutral-200/90 overflow-hidden shadow-[0_8px_28px_rgba(0,0,0,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Proyek</th>
                  <th className="py-3.5 px-4">Slug</th>
                  <th className="py-3.5 px-4">Tags</th>
                  <th className="py-3.5 px-4 text-center">Featured</th>
                  <th className="py-3.5 px-4 text-center">Urutan</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-neutral-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-neutral-950">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-neutral-100 overflow-hidden shrink-0 border border-neutral-200">
                          {project.thumbnail_url ? (
                            <img
                              src={project.thumbnail_url}
                              alt={project.title}
                              className="w-full h-full object-cover"
                              onError={(e) => ((e.target as HTMLElement).style.display = 'none')}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-neutral-400">
                              <Layers className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-neutral-950 truncate max-w-[200px]">
                            {project.title}
                          </p>
                          <p className="text-[11px] text-neutral-500 line-clamp-1 max-w-[240px]">
                            {project.description || '-'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-neutral-500 text-xs">
                      {project.slug}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[220px]">
                        {project.tags?.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => onToggleFeatured(project)}
                        className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                          project.featured
                            ? 'text-amber-500 bg-neutral-950 hover:bg-neutral-800'
                            : 'text-neutral-300 hover:text-amber-500'
                        }`}
                        title="Toggle Featured"
                      >
                        <Star className={`w-4 h-4 ${project.featured ? 'fill-amber-400' : ''}`} />
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-xs text-neutral-600">
                      {project.weight}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onOpenEditModal(project)}
                          className="p-1.5 text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteProject(project.id, project.title)}
                          className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
