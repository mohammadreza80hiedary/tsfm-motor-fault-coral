import { useState } from 'react';
import { Archive, Cpu } from 'lucide-react';
import BenchmarksSection from './components/BenchmarksSection';
import NotebookViewer from './components/NotebookViewer';
import OverviewSection from './components/OverviewSection';
import RepositorySection from './components/RepositorySection';
import { REPO_NAME } from './data/repoFiles';
import {
  downloadReferenceNotebook,
  downloadRepositoryZip,
} from './utils/exportRepo';

type NavTab = 'overview' | 'benchmarks' | 'repository' | 'notebook';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('repository');
  const [notebookMode, setNotebookMode] = useState<'reproduce' | 'reference'>('reproduce');
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((current) => (current === msg ? null : current));
    }, 3500);
  };

  const handleDownloadZip = async () => {
    if (isExportingZip) return;
    setIsExportingZip(true);
    try {
      const { fileCount } = await downloadRepositoryZip();
      showNotice(`Exported ${REPO_NAME}.zip (${fileCount} English-only repository files)`);
    } catch {
      showNotice('Could not generate ZIP archive — try downloading files individually.');
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleDownloadNotebook = async () => {
    try {
      await downloadReferenceNotebook();
      showNotice('Downloaded Data_Efficient_Motor_Fault.ipynb');
    } catch {
      showNotice('Could not download reference notebook.');
    }
  };

  const handleOpenNotebook = (which: 'reproduce' | 'reference') => {
    setNotebookMode(which);
    setActiveTab('notebook');
  };

  const navItems: { id: NavTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'benchmarks', label: 'Benchmarks' },
    { id: 'repository', label: 'Repository' },
    { id: 'notebook', label: 'Notebooks' },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-2 text-left cursor-pointer shrink-0"
          >
            <div className="flex h-7 w-7 items-center justify-center border border-slate-900 bg-slate-900 text-white">
              <Cpu className="h-4 w-4" />
            </div>
            <span className="font-mono text-sm font-semibold tracking-tight text-slate-900 whitespace-nowrap">
              motor-fd
            </span>
          </button>

          {/* Zone 2: Single-Line Navigation */}
          <nav aria-label="Primary sections" className="flex items-center gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-blue-600 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary CTA */}
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isExportingZip}
            className="hidden sm:inline-flex items-center gap-2 border border-blue-600 bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Archive className="h-3.5 w-3.5" />
            {isExportingZip ? 'Exporting...' : 'Download Repo ZIP'}
          </button>
        </div>
      </header>

      {/* Non-intrusive status notice */}
      {notice && (
        <div className="border-b border-blue-200 bg-blue-50 px-4 py-2 text-center font-mono text-xs text-blue-900">
          {notice}
        </div>
      )}

      {/* Main Viewport */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {activeTab === 'overview' && (
          <OverviewSection
            onNavigate={setActiveTab}
            onDownloadNotebook={handleDownloadNotebook}
          />
        )}
        {activeTab === 'benchmarks' && <BenchmarksSection />}
        {activeTab === 'repository' && (
          <RepositorySection
            onDownloadZip={handleDownloadZip}
            onOpenNotebook={handleOpenNotebook}
            isExportingZip={isExportingZip}
            onNotify={showNotice}
          />
        )}
        {activeTab === 'notebook' && (
          <NotebookViewer
            initialMode={notebookMode}
            onDownloadReferenceNotebook={handleDownloadNotebook}
          />
        )}
      </main>

      {/* Compact Scientific Footer */}
      <footer className="border-t border-slate-200 bg-slate-50/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 font-mono text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            Hiedary &amp; Harizavian · Shahid Chamran University of Ahvaz · DOI 10.5281/zenodo.25446203
          </span>
          <span>motor_fd v1.0.0 · MantisV2 + MOMENT-1-small + CORAL · MIT / CC-BY-4.0</span>
        </div>
      </footer>
    </div>
  );
}
