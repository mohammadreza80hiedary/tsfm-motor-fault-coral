import { useEffect, useMemo, useState } from 'react';
import { Download, Search, Terminal } from 'lucide-react';
import {
  REFERENCE_NOTEBOOK_REPO_PATH,
  REFERENCE_NOTEBOOK_URL,
} from '../data/benchmarks';
import { REPO_CODE_FILES } from '../data/repoCodeFiles';
import { downloadSingleFile } from '../utils/exportRepo';

interface NotebookOutput {
  output_type: string;
  text?: string | string[];
  data?: {
    'text/plain'?: string | string[];
    'image/png'?: string;
  };
  evalue?: string;
}

interface NotebookCell {
  cell_type: 'code' | 'markdown';
  execution_count?: number | null;
  source: string | string[];
  outputs?: NotebookOutput[];
}

interface ParsedNotebook {
  cells: NotebookCell[];
}

interface NotebookViewerProps {
  initialMode?: 'reproduce' | 'reference';
  onDownloadReferenceNotebook: () => void;
}

function joinLines(val: string | string[] | undefined): string {
  if (!val) return '';
  return Array.isArray(val) ? val.join('') : val;
}

export default function NotebookViewer({
  initialMode = 'reproduce',
  onDownloadReferenceNotebook,
}: NotebookViewerProps) {
  const [mode, setMode] = useState<'reproduce' | 'reference'>(initialMode);
  const [refNotebook, setRefNotebook] = useState<ParsedNotebook | null>(null);
  const [loadingRef, setLoadingRef] = useState(false);
  const [errorRef, setErrorRef] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'figures' | 'code'>('all');

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const reproNotebookFile = useMemo(
    () => REPO_CODE_FILES.find((f) => f.path === 'notebooks/reproduce_experiments.ipynb'),
    []
  );

  const reproNotebook: ParsedNotebook | null = useMemo(() => {
    if (!reproNotebookFile) return null;
    try {
      return JSON.parse(reproNotebookFile.content) as ParsedNotebook;
    } catch {
      return null;
    }
  }, [reproNotebookFile]);

  useEffect(() => {
    if (mode !== 'reference' || refNotebook) return;
    let cancelled = false;
    setLoadingRef(true);
    setErrorRef(null);
    fetch(REFERENCE_NOTEBOOK_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: ParsedNotebook) => {
        if (!cancelled) {
          setRefNotebook(data);
          setLoadingRef(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorRef(err instanceof Error ? err.message : 'Unable to load notebook');
          setLoadingRef(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [mode, refNotebook]);

  const activeNotebook = mode === 'reproduce' ? reproNotebook : refNotebook;
  const activePath =
    mode === 'reproduce'
      ? 'notebooks/reproduce_experiments.ipynb'
      : REFERENCE_NOTEBOOK_REPO_PATH;

  const filteredCells = useMemo(() => {
    if (!activeNotebook) return [];
    const q = query.trim().toLowerCase();
    return activeNotebook.cells
      .map((cell, index) => ({ cell, index }))
      .filter(({ cell }) => {
        if (filter === 'code' && cell.cell_type !== 'code') return false;
        if (filter === 'figures') {
          const hasImg = (cell.outputs ?? []).some((o) => Boolean(o.data?.['image/png']));
          if (!hasImg) return false;
        }
        if (!q) return true;
        const src = joinLines(cell.source).toLowerCase();
        const out = (cell.outputs ?? [])
          .map((o) => joinLines(o.text) + joinLines(o.data?.['text/plain']))
          .join('\n')
          .toLowerCase();
        return src.includes(q) || out.includes(q);
      });
  }, [activeNotebook, query, filter]);

  const figureCount = useMemo(() => {
    if (!activeNotebook) return 0;
    return activeNotebook.cells.reduce(
      (acc, c) =>
        acc + (c.outputs ?? []).filter((o) => Boolean(o.data?.['image/png'])).length,
      0
    );
  }, [activeNotebook]);

  const handleDownloadActive = async () => {
    if (mode === 'reference') {
      onDownloadReferenceNotebook();
    } else if (reproNotebookFile) {
      await downloadSingleFile(reproNotebookFile);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs text-blue-600">{activePath}</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Notebook Inspector
          </h1>
          <p className="text-xs text-slate-500">
            Switch between the clean modular reproduction notebook and the original 19-cell archived reference log
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => {
                setMode('reproduce');
                setFilter('all');
              }}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                mode === 'reproduce'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 border border-transparent'
              }`}
            >
              reproduce_experiments.ipynb
            </button>
            <button
              type="button"
              onClick={() => setMode('reference')}
              className={`px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                mode === 'reference'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 border border-transparent'
              }`}
            >
              Archived Reference (19 cells)
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadActive}
            className="inline-flex items-center gap-2 border border-blue-600 bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Download .ipynb
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter cells (e.g. run_cwru_benchmark, coral, MOMENT, PMSM)..."
            className="w-full border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 border border-slate-200 bg-slate-50 p-1">
          {(
            [
              { id: 'all', label: `All Cells (${activeNotebook?.cells.length ?? 0})` },
              ...(mode === 'reference'
                ? [{ id: 'figures' as const, label: `With Figures (${figureCount})` }]
                : []),
              { id: 'code', label: 'Code Only' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                filter === f.id
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 border border-transparent'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'reference' && loadingRef && (
        <div className="border border-slate-200 bg-slate-50 p-8 text-center font-mono text-xs text-slate-500">
          Loading {REFERENCE_NOTEBOOK_REPO_PATH}...
        </div>
      )}

      {mode === 'reference' && errorRef && (
        <div className="border border-rose-200 bg-rose-50 p-4 font-mono text-xs text-rose-700">
          Failed to read archived reference notebook: {errorRef}
        </div>
      )}

      {activeNotebook && (
        <div className="space-y-4">
          {filteredCells.length === 0 ? (
            <div className="border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              No notebook cells match your filter.
            </div>
          ) : (
            filteredCells.map(({ cell, index }) => {
              const sourceText = joinLines(cell.source);
              const outputs = cell.outputs ?? [];
              const streamText = outputs
                .filter((o) => o.output_type === 'stream' || o.data?.['text/plain'])
                .map((o) => joinLines(o.text) || joinLines(o.data?.['text/plain']))
                .filter(Boolean)
                .join('\n')
                .trim();

              const pngImages = outputs
                .map((o) => o.data?.['image/png'])
                .filter((img): img is string => Boolean(img));

              return (
                <article key={`${mode}-${index}`} className="border border-slate-200 bg-white">
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 font-mono text-[11px] text-slate-500">
                    <span>
                      CELL {String(index + 1).padStart(2, '0')} ·{' '}
                      {cell.cell_type === 'code'
                        ? `In [${cell.execution_count ?? ' '}]`
                        : 'Markdown'}
                    </span>
                    <span>
                      {pngImages.length > 0
                        ? `${pngImages.length} figure(s)`
                        : `${sourceText.split('\n').length} lines`}
                    </span>
                  </div>

                  <div className="overflow-x-auto bg-white p-4">
                    <pre className="font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
                      {sourceText}
                    </pre>
                  </div>

                  {streamText && (
                    <div className="border-t border-slate-200 bg-slate-50/80 px-4 py-3">
                      <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        <Terminal className="h-3 w-3" />
                        Execution Output
                      </div>
                      <pre className="max-h-64 overflow-auto font-mono text-[11px] leading-relaxed text-slate-700 whitespace-pre-wrap">
                        {streamText}
                      </pre>
                    </div>
                  )}

                  {pngImages.length > 0 && (
                    <div className="border-t border-slate-200 bg-white p-4 space-y-4">
                      {pngImages.map((b64, imgIdx) => (
                        <div key={imgIdx} className="border border-slate-200 p-2 bg-white">
                          <img
                            src={`data:image/png;base64,${b64.replace(/\s+/g, '')}`}
                            alt={`Cell ${index + 1} empirical figure ${imgIdx + 1}`}
                            className="mx-auto max-h-[480px] w-auto object-contain"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
