import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ImagePlus,
  Plus,
  Save,
  Star,
  Trash2,
  User,
  FolderKanban,
  X,
} from 'lucide-react';
import type { Profile, Project } from '../types';
import {
  deleteUploadedImage,
  saveProfileToDisk,
  saveProjectsToDisk,
  uploadImageFile,
} from '../lib/localStudioApi';

interface LocalStudioModalProps {
  open: boolean;
  projects: Project[];
  profile: Profile;
  onProjectsChange: (projects: Project[]) => void;
  onProfileChange: (profile: Profile) => void;
  onClose: () => void;
}

const CATEGORY_PRESETS = ['Web App', 'Dev Tool', 'Open Source', 'Full-Stack', 'UI / Interactive'];

function createEmptyProject(): Project {
  return {
    id: `project-${Date.now()}`,
    title: '',
    tagline: '',
    description: '',
    category: 'Web App',
    year: String(new Date().getFullYear()),
    role: 'Creator',
    techStack: [],
    coverImage: '',
    screenshots: [],
    liveUrl: '',
    repoUrl: '',
    highlights: [],
    featured: false,
  };
}

export function LocalStudioModal({
  open,
  projects,
  profile,
  onProjectsChange,
  onProfileChange,
  onClose,
}: LocalStudioModalProps) {
  const [tab, setTab] = useState<'projects' | 'profile'>('projects');
  const [selectedId, setSelectedId] = useState<string | null>(projects[0]?.id ?? null);
  const [draft, setDraft] = useState<Project>(projects[0] ?? createEmptyProject());
  const [techInput, setTechInput] = useState((projects[0]?.techStack ?? []).join(', '));
  const [highlightsInput, setHighlightsInput] = useState((projects[0]?.highlights ?? []).join('\n'));
  const [profileDraft, setProfileDraft] = useState<Profile>(profile);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  };

  const selectProject = (project: Project) => {
    setSelectedId(project.id);
    setDraft(project);
    setTechInput(project.techStack.join(', '));
    setHighlightsInput(project.highlights.join('\n'));
  };

  const handleNewProject = () => {
    const fresh = createEmptyProject();
    setSelectedId(null);
    setDraft(fresh);
    setTechInput('');
    setHighlightsInput('');
  };

  const handleUploadFiles = async (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      notify('err', 'Please select image files (PNG / JPG / WebP / GIF / SVG)');
      return;
    }

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of imageFiles) {
        const url = await uploadImageFile(file);
        uploadedUrls.push(url);
      }

      setDraft((prev) => {
        const nextScreenshots = Array.from(new Set([...prev.screenshots, ...uploadedUrls]));
        return {
          ...prev,
          coverImage: prev.coverImage || uploadedUrls[0] || '',
          screenshots: nextScreenshots,
        };
      });
      notify(
        'ok',
        `Uploaded ${uploadedUrls.length} ${uploadedUrls.length === 1 ? 'image' : 'images'} to public/uploads/`
      );
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveScreenshot = async (url: string) => {
    setDraft((prev) => {
      const nextScreenshots = prev.screenshots.filter((item) => item !== url);
      const nextCover = prev.coverImage === url ? nextScreenshots[0] || '' : prev.coverImage;
      return { ...prev, coverImage: nextCover, screenshots: nextScreenshots };
    });
    if (url.startsWith('/uploads/') && !url.includes('sample-')) {
      try {
        await deleteUploadedImage(url);
      } catch {
        // Ignore cleanup failure
      }
    }
  };

  const handleSaveProject = async () => {
    if (!draft.title.trim()) {
      notify('err', 'Please enter a project title');
      return;
    }

    const parsedTech = techInput
      .split(/[,，\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedHighlights = highlightsInput
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const normalized: Project = {
      ...draft,
      title: draft.title.trim(),
      tagline: draft.tagline.trim(),
      description: draft.description.trim(),
      category: draft.category.trim() || 'Web App',
      year: draft.year.trim() || String(new Date().getFullYear()),
      role: draft.role.trim(),
      liveUrl: draft.liveUrl.trim(),
      repoUrl: draft.repoUrl.trim(),
      techStack: parsedTech,
      highlights: parsedHighlights,
      coverImage: draft.coverImage || draft.screenshots[0] || '',
    };

    const exists = selectedId !== null && projects.some((p) => p.id === selectedId);
    const nextProjects = exists
      ? projects.map((p) => (p.id === selectedId ? normalized : p))
      : [normalized, ...projects];

    setSaving(true);
    try {
      await saveProjectsToDisk(nextProjects);
      onProjectsChange(nextProjects);
      setSelectedId(normalized.id);
      setDraft(normalized);
      notify('ok', 'Saved to src/data/projects.json');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    const nextProjects = projects.filter((p) => p.id !== id);
    setSaving(true);
    try {
      await saveProjectsToDisk(nextProjects);
      onProjectsChange(nextProjects);
      if (selectedId === id) {
        if (nextProjects[0]) {
          selectProject(nextProjects[0]);
        } else {
          handleNewProject();
        }
      }
      notify('ok', 'Deleted project and updated JSON');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  const handleMoveProject = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const nextProjects = [...projects];
    const [moved] = nextProjects.splice(index, 1);
    nextProjects.splice(target, 0, moved);
    onProjectsChange(nextProjects);
    try {
      await saveProjectsToDisk(nextProjects);
      notify('ok', 'Updated project order');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to save order');
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await saveProfileToDisk(profileDraft);
      onProfileChange(profileDraft);
      notify('ok', 'Saved to src/data/profile.json');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-6">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-[#FAFAFA] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <h2 className="text-sm font-semibold text-zinc-900">Local Portfolio Studio</h2>
            </div>

            <div className="flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTab('projects')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors ${tab === 'projects'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
                  }`}
              >
                <FolderKanban className="h-3.5 w-3.5" />
                <span>Projects ({projects.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileDraft(profile);
                  setTab('profile');
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors ${tab === 'profile'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
                  }`}
              >
                <User className="h-3.5 w-3.5" />
                <span>Profile</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {statusMessage && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${statusMessage.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-700'
                  }`}
              >
                {statusMessage.type === 'ok' && <Check className="h-3.5 w-3.5" />}
                {statusMessage.text}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
              aria-label="Close Studio"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Info strip */}
        <div className="border-b border-zinc-200/80 bg-zinc-50 px-6 py-2 text-xs text-zinc-500">
          Local dev mode: uploaded images are saved to{' '}
          <code className="text-zinc-800">public/uploads/</code> and metadata is written to{' '}
          <code className="text-zinc-800">src/data/</code>. This Studio is automatically hidden in
          production builds (<code className="text-zinc-800">npm run build</code>).
        </div>

        {/* Body */}
        {tab === 'projects' ? (
          <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12">
            {/* Sidebar list */}
            <aside className="flex flex-col border-b border-zinc-200 bg-white md:col-span-4 md:border-r md:border-b-0">
              <div className="border-b border-zinc-100 p-4">
                <button
                  type="button"
                  onClick={handleNewProject}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-900 hover:bg-white hover:text-zinc-900"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Project</span>
                </button>
              </div>

              <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
                {projects.map((p, index) => (
                  <div
                    key={p.id}
                    onClick={() => selectProject(p)}
                    className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 transition-all ${selectedId === p.id
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-transparent bg-white hover:border-zinc-200 hover:bg-zinc-50'
                      }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {p.featured && (
                          <Star
                            className={`h-3 w-3 shrink-0 fill-current ${selectedId === p.id ? 'text-amber-300' : 'text-amber-500'
                              }`}
                          />
                        )}
                        <p className="truncate text-sm font-medium">{p.title}</p>
                      </div>
                      <p
                        className={`mt-0.5 truncate font-mono text-[11px] ${selectedId === p.id ? 'text-zinc-300' : 'text-zinc-400'
                          }`}
                      >
                        {p.category} · {p.year}
                      </p>
                    </div>

                    <div
                      className="flex shrink-0 items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveProject(index, -1)}
                        className={`cursor-pointer rounded p-1 disabled:opacity-25 ${selectedId === p.id ? 'hover:bg-white/15' : 'text-zinc-400 hover:bg-zinc-200'
                          }`}
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === projects.length - 1}
                        onClick={() => handleMoveProject(index, 1)}
                        className={`cursor-pointer rounded p-1 disabled:opacity-25 ${selectedId === p.id ? 'hover:bg-white/15' : 'text-zinc-400 hover:bg-zinc-200'
                          }`}
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p.id)}
                        className={`cursor-pointer rounded p-1 ${selectedId === p.id
                          ? 'text-zinc-300 hover:bg-red-500/20 hover:text-red-200'
                          : 'text-zinc-400 hover:bg-red-50 hover:text-red-600'
                          }`}
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {projects.length === 0 && (
                  <p className="py-10 text-center text-xs text-zinc-400">
                    No projects yet. Click &ldquo;New Project&rdquo; above to add one.
                  </p>
                )}
              </div>
            </aside>

            {/* Right Editor */}
            <div className="flex min-h-0 flex-col md:col-span-8">
              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                {/* Screenshot upload zone */}
                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Screenshots (drag &amp; drop or multi-select; click a thumbnail to set as cover)
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      if (e.dataTransfer.files.length > 0) {
                        void handleUploadFiles(e.dataTransfer.files);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-7 text-center transition-colors ${isDragging
                      ? 'border-zinc-900 bg-zinc-100'
                      : 'border-zinc-200 bg-white hover:border-zinc-400'
                      }`}
                  >
                    <ImagePlus className="h-6 w-6 text-zinc-400" />
                    <p className="mt-2 text-xs font-medium text-zinc-700">
                      {uploading
                        ? 'Saving to public/uploads/ ...'
                        : 'Click to browse images, or drag and drop here'}
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      Recommended: 16:10 or 16:9 screenshots (PNG / JPG / WebP)
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          void handleUploadFiles(e.target.files);
                          e.target.value = '';
                        }
                      }}
                    />
                  </div>

                  {draft.screenshots.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {draft.screenshots.map((url) => {
                        const isCover = draft.coverImage === url;
                        return (
                          <div
                            key={url}
                            onClick={() => setDraft((prev) => ({ ...prev, coverImage: url }))}
                            className={`group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-lg border bg-zinc-100 ${isCover ? 'border-zinc-900 ring-2 ring-zinc-900/15' : 'border-zinc-200'
                              }`}
                          >
                            <img src={url} alt="" className="h-full w-full object-cover" />
                            {isCover && (
                              <span className="absolute top-2 left-2 rounded bg-zinc-900/85 px-1.5 py-0.5 font-mono text-[10px] text-white">
                                Cover
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                void handleRemoveScreenshot(url);
                              }}
                              className="absolute top-2 right-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100 hover:bg-red-600"
                              title="Remove screenshot"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Basic fields */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">Project Title *</label>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                      placeholder="e.g. MonoNote Workspace"
                      className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">Category</label>
                    <input
                      type="text"
                      list="category-presets"
                      value={draft.category}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                      placeholder="Web App / Dev Tool / Open Source"
                      className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                    />
                    <datalist id="category-presets">
                      {CATEGORY_PRESETS.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">Tagline</label>
                  <input
                    type="text"
                    value={draft.tagline}
                    onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                    placeholder="A concise one-line summary of what this project does"
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">Live Demo URL</label>
                    <input
                      type="url"
                      value={draft.liveUrl}
                      onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })}
                      placeholder="https://your-project.vercel.app"
                      className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">
                      Source Repository URL (GitHub)
                    </label>
                    <input
                      type="url"
                      value={draft.repoUrl}
                      onChange={(e) => setDraft({ ...draft, repoUrl: e.target.value })}
                      placeholder="https://github.com/username/repo"
                      className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-zinc-900"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">Year</label>
                    <input
                      type="text"
                      value={draft.year}
                      onChange={(e) => setDraft({ ...draft, year: e.target.value })}
                      placeholder="2026"
                      className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700">Role</label>
                    <input
                      type="text"
                      value={draft.role}
                      onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                      placeholder="Creator / Frontend Lead"
                      className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700">
                      <input
                        type="checkbox"
                        checked={draft.featured}
                        onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                        className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
                      />
                      <span>Featured (wide hero card)</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Tech Stack (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    placeholder="React, TypeScript, Tailwind CSS, Next.js"
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">Description</label>
                  <textarea
                    rows={4}
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    placeholder="Describe the background, architecture, or key problem solved..."
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm leading-relaxed text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Key Highlights (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={highlightsInput}
                    onChange={(e) => setHighlightsInput(e.target.value)}
                    placeholder={
                      'Sub-millisecond full-text search\nZero-backend static deployment\nResponsive minimalist UI'
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm leading-relaxed text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              {/* Footer save bar */}
              <div className="flex items-center justify-between border-t border-zinc-200 bg-white px-6 py-3.5">
                <span className="text-xs text-zinc-400">
                  {selectedId ? 'Editing existing project' : 'Creating new project'}
                </span>
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={handleSaveProject}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-zinc-900 px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{saving ? 'Saving...' : 'Save to Project Files'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Profile Tab */
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="mx-auto w-full max-w-2xl flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Name</label>
                  <input
                    type="text"
                    value={profileDraft.name}
                    onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Role / Title</label>
                  <input
                    type="text"
                    value={profileDraft.role}
                    onChange={(e) => setProfileDraft({ ...profileDraft, role: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700">Bio</label>
                <textarea
                  rows={4}
                  value={profileDraft.bio}
                  onChange={(e) => setProfileDraft({ ...profileDraft, bio: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm leading-relaxed text-zinc-900 outline-none focus:border-zinc-900"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Location</label>
                  <input
                    type="text"
                    value={profileDraft.location}
                    onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Availability Badge
                  </label>
                  <input
                    type="text"
                    value={profileDraft.availability}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, availability: e.target.value })
                    }
                    placeholder="e.g. Open to opportunities"
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Email</label>
                  <input
                    type="email"
                    value={profileDraft.email}
                    onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">GitHub URL</label>
                  <input
                    type="url"
                    value={profileDraft.github ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, github: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">Website / Blog</label>
                  <input
                    type="url"
                    value={profileDraft.website ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, website: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">X / Twitter</label>
                  <input
                    type="url"
                    value={profileDraft.x ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, x: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-zinc-200 bg-white px-6 py-3.5">
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveProfile}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-zinc-900 px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
