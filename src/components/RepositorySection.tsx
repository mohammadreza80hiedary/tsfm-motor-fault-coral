import { useState } from 'react';
import {
  Archive,
  BookOpen,
  Check,
  Copy,
  Download,
  FileCode2,
  FileCog,
  FileText,
  FolderOpen,
} from 'lucide-react';
import { REPO_FILES, REPO_NAME, RepoFile } from '../data/repoFiles';
import { downloadSingleFile } from '../utils/exportRepo';

interface RepositorySectionProps {
  onDownloadZip: () => void;
  onOpenNotebook: (which: 'reproduce' | 'reference') => void;
  isExportingZip: boolean;
  onNotify: (msg: string) => void;
}

const FOLDER_ORDER = [
  '.github/workflows',
  'configs',
  'docs',
  'notebooks',
  'src/motor_fd',
  'tests',
];

export default function RepositorySection({
  onDownloadZip,
  onOpenNotebook,
  isExportingZip,
  onNotify,
}: RepositorySectionProps) {
  const [selectedPath, setSelectedPath] = useState<string>('README.md');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile: RepoFile =
    REPO_FILES.find((f) => f.path === selectedPath) ?? REPO_FILES[0];

  const handleCopy = async () => {
    if (activeFile.isReferenceNotebook) {
      onNotify('Use "Download .ipynb" or "Open Notebook Inspector" for the archived binary-output notebook.');
      return;
    }
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      onNotify(`Copied ${activeFile.path} to clipboard`);
      setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      onNotify('Clipboard access blocked in this frame — use Download instead.');
    }
  };

  const handleDownloadFile = async () => {
    try {
      await downloadSingleFile(activeFile);
      onNotify(`Downloaded ${activeFile.name}`);
    } catch {
      onNotify(`Could not download ${activeFile.name}`);
    }
  };

  const rootFiles = REPO_FILES.filter((f) => f.folder === '');

  const renderIcon = (file: RepoFile) => {
    if (file.language === 'ipynb') {
      return <BookOpen className="h-3.5 w-3.5 shrink-0 text-blue-600" />;
    }
    if (file.language === 'python') {
      return <FileCode2 className="h-3.5 w-3.5 shrink-0 text-slate-500" />;
    }
    if (file.language === 'yaml' || file.language === 'toml') {
      return <FileCog className="h-3.5 w-3.5 shrink-0 text-slate-500" />;
    }
    return <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500" />;
  };

  const renderFileRow = (file: RepoFile, indent = false) => {
    const active = file.path === activeFile.path;
    return (
      <button
        key={file.path}
        type="button"
        onClick={() => setSelectedPath(file.path)}
        className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs transition-colors cursor-pointer ${
          indent ? 'pl-7' : ''
        } ${
          active
            ? 'bg-blue-50 text-blue-800 font-semibold'
            : 'text-slate-700 hover:bg-slate-100/80'
        }`}
      >
        {renderIcon(file)}
        <span className="truncate font-mono">{file.name}</span>
      </button>
    );
  };

  const lineCount = activeFile.isReferenceNotebook
    ? null
    : activeFile.content.split('\n').length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-slate-500">
            {REPO_NAME} · English-only · {REPO_FILES.length} files · MIT / CC-BY-4.0
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Publication-Grade GitHub Repository
          </h1>
          <p className="text-xs text-slate-500">
            Complete modular <span className="font-mono">src/motor_fd/</span> package, CI workflow, YAML configs, pytest suite, citation files, and reproduction notebook
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isExportingZip}
          className="inline-flex items-center gap-2 border border-blue-600 bg-blue-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          <Archive className="h-4 w-4" />
          {isExportingZip ? 'Bundling Repo ZIP...' : 'Export Complete Repo (.zip)'}
        </button>
      </div>

      {/* Asymmetric Split Console: Nested File Tree Left, Source Viewer Right */}
      <div className="grid grid-cols-1 border border-slate-200 bg-white lg:grid-cols-[300px_1fr]">
        <aside className="border-b border-slate-200 bg-slate-50/70 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2.5 font-mono text-[11px] uppercase tracking-wider text-slate-500">
            <span>Repository Tree</span>
            <span>{REPO_FILES.length} files</span>
          </div>

          <div className="max-h-[640px] overflow-y-auto divide-y divide-slate-200/70 py-1">
            {FOLDER_ORDER.map((folder) => {
              const items = REPO_FILES.filter((f) => f.folder === folder);
              if (items.length === 0) return null;
              return (
                <div key={folder} className="py-1">
                  <div className="flex items-center gap-2 px-3 py-1 font-mono text-[11px] font-semibold text-slate-600">
                    <FolderOpen
                      className={`h-3.5 w-3.5 shrink-0 ${
                        folder === 'src/motor_fd' || folder === 'notebooks'
                          ? 'text-blue-600'
                          : 'text-slate-500'
                      }`}
                    />
                    <span className="truncate">{folder}/</span>
                  </div>
                  {items.map((f) => renderFileRow(f, true))}
                </div>
              );
            })}

            <div className="py-1">
              {rootFiles.map((f) => renderFileRow(f, false))}
            </div>
          </div>
        </aside>

        {/* Source Viewer */}
        <div className="min-w-0 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-900">
                <span className="truncate">{activeFile.path}</span>
                {lineCount !== null && (
                  <span className="font-normal text-slate-400">· {lineCount} lines</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 truncate">{activeFile.summary}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeFile.language === 'ipynb' && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenNotebook(
                      activeFile.isReferenceNotebook ? 'reference' : 'reproduce'
                    )
                  }
                  className="inline-flex items-center gap-1.5 border border-blue-600 bg-white px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Render Cells
                </button>
              )}

              {!activeFile.isReferenceNotebook && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  {copiedPath === activeFile.path ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-500" />
                      Copy
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleDownloadFile}
                className="inline-flex items-center gap-1.5 border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" />
                Download
              </button>
            </div>
          </div>

          {activeFile.isReferenceNotebook ? (
            <div className="p-8 space-y-4 bg-white">
              <div className="max-w-xl space-y-3">
                <p className="font-mono text-xs uppercase tracking-wider text-blue-600">
                  Archived Reference Execution Log
                </p>
                <h2 className="text-lg font-semibold text-slate-900">
                  notebooks/Data_Efficient_Motor_Fault.ipynb
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  Original executed notebook preserving all 19 cells, raw stdout logs, and embedded
                  matplotlib figures. Packaged alongside the clean modular{' '}
                  <span className="font-mono">notebooks/reproduce_experiments.ipynb</span> inside the
                  exported repository ZIP.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenNotebook('reference')}
                    className="inline-flex items-center gap-2 border border-blue-600 bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Inspect Executed Cells &amp; Plots
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadFile}
                    className="inline-flex items-center gap-2 border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download .ipynb
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-h-[640px] overflow-auto bg-white p-4">
              <pre className="font-mono text-xs leading-relaxed text-slate-800 whitespace-pre">
                {activeFile.content}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
