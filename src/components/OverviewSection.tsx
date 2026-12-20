import { ArrowRight, BookOpen, Download, FolderGit2, Layers } from 'lucide-react';
import { CWRU_MEANS, PROGRESSION_STAGES } from '../data/benchmarks';

interface OverviewSectionProps {
  onNavigate: (tab: 'overview' | 'benchmarks' | 'repository' | 'notebook') => void;
  onDownloadNotebook: () => void;
}

export default function OverviewSection({
  onNavigate,
  onDownloadNotebook,
}: OverviewSectionProps) {
  return (
    <div className="space-y-10">
      {/* Publication Header */}
      <section className="border-b border-slate-200 pb-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-wider text-blue-600">
              DOI 10.5281/zenodo.25446203 (Planned) · MIT (Code) · CC-BY-4.0 (Paper)
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl leading-snug">
              Data-Efficient and Load-Invariant Motor Fault Diagnosis via Frozen Time-Series
              Foundation Models, Time-Frequency Fusion, and CORAL Alignment
            </h1>
            <p className="font-mono text-xs text-slate-600">
              Mohammadreza Hiedary (First Author) · Hossein Harizavian (Second Author) · Shahid
              Chamran University of Ahvaz
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              Reproducible research repository implementing the modular{' '}
              <span className="font-mono text-slate-800">motor_fd</span> package: frozen{' '}
              <span className="font-mono text-slate-800">paris-noah/MantisV2</span> (layer 2,{' '}
              <span className="font-mono text-slate-800">combined</span>) and{' '}
              <span className="font-mono text-slate-800">AutonLab/MOMENT-1-small</span> adapters,
              dual-domain <span className="font-mono text-slate-800">L=512</span> Time + interpolated{' '}
              <span className="font-mono text-slate-800">|rFFT(X)|</span> fusion, unsupervised CORAL
              covariance alignment (<span className="font-mono text-slate-800">reg=1.0</span>), and
              Logistic Regression (<span className="font-mono text-slate-800">max_iter=1000</span>).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('repository')}
              className="inline-flex items-center gap-2 border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <FolderGit2 className="h-4 w-4 text-slate-600" />
              Browse Repository
            </button>
            <button
              type="button"
              onClick={onDownloadNotebook}
              className="inline-flex items-center gap-2 border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              Reference .ipynb
            </button>
          </div>
        </div>
      </section>

      {/* Precision KPI Metric Strip */}
      <section aria-label="Headline Empirical Metrics">
        <div className="grid grid-cols-1 border border-slate-200 bg-white sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              CWRU 6-Task Mean (5% Labels)
            </p>
            <div className="mt-2 flex items-baseline">
              <span className="font-mono text-3xl font-semibold tabular-nums text-slate-900">
                {CWRU_MEANS.mantisOurs.toFixed(2)}
              </span>
              <span className="ml-1.5 font-mono text-xs uppercase text-slate-400">%</span>
            </div>
            <p className="mt-2 font-mono text-xs text-emerald-700">
              Range 90.65%–98.69% vs CNN 50.05%–74.66%
            </p>
          </div>

          <div className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              GPU Feature Extraction
            </p>
            <div className="mt-2 flex items-baseline">
              <span className="font-mono text-3xl font-semibold tabular-nums text-slate-900">
                1.17
              </span>
              <span className="ml-1.5 font-mono text-xs uppercase text-slate-400">SEC</span>
            </div>
            <p className="mt-2 font-mono text-xs text-slate-500">
              vs 20m 55s Mantis-8M fine-tuning
            </p>
          </div>

          <div className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              0HP → 3HP Ablation Gain
            </p>
            <div className="mt-2 flex items-baseline">
              <span className="font-mono text-3xl font-semibold tabular-nums text-slate-900">
                +13.68
              </span>
              <span className="ml-1.5 font-mono text-xs uppercase text-slate-400">PTS</span>
            </div>
            <p className="mt-2 font-mono text-xs text-blue-700">
              80.67% Time-Only → 94.35% Full
            </p>
          </div>

          <div className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
              PMSM 3-Phase In-Domain
            </p>
            <div className="mt-2 flex items-baseline">
              <span className="font-mono text-3xl font-semibold tabular-nums text-slate-900">
                92.92
              </span>
              <span className="ml-1.5 font-mono text-xs uppercase text-slate-400">%</span>
            </div>
            <p className="mt-2 font-mono text-xs text-slate-500">
              1.0 kW (80% split, 100kHz→10kHz)
            </p>
          </div>
        </div>
      </section>

      {/* Dual-Domain Pipeline Vector Schematic */}
      <section className="border border-slate-200 bg-slate-50/60 p-6">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Dual-Domain Frozen TSFM + Unsupervised CORAL Pipeline
            </h2>
            <p className="text-xs text-slate-500">
              Implemented in <span className="font-mono">src/motor_fd/preprocessing.py</span>,{' '}
              <span className="font-mono">models.py</span>, and{' '}
              <span className="font-mono">alignment.py</span>
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500">
            L = 512 · CORAL reg = 1.0 · LR max_iter = 1000
          </span>
        </div>

        <div className="overflow-x-auto bg-white border border-slate-200 p-4">
          <svg
            viewBox="0 0 980 236"
            className="w-full min-w-[760px] h-auto"
            role="img"
            aria-label="Dual-Domain Time and FFT feature extraction followed by CORAL covariance alignment and Logistic Regression"
          >
            <defs>
              <marker
                id="arrowHead"
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill="#64748B" />
              </marker>
              <marker
                id="arrowBlue"
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill="#2563EB" />
              </marker>
            </defs>

            {/* Stage 1: Input Signal */}
            <rect x="14" y="64" width="152" height="106" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
            <text x="26" y="86" fontSize="10" fontFamily="IBM Plex Mono" fill="#64748B">
              01 · SENSOR INPUT
            </text>
            <text x="26" y="106" fontSize="12.5" fontWeight="600" fontFamily="IBM Plex Sans" fill="#0F172A">
              Raw Window x(t)
            </text>
            <polyline
              fill="none"
              stroke="#2563EB"
              strokeWidth="1.5"
              points="26,136 36,124 44,148 54,118 64,146 74,126 84,142 94,120 104,146 114,128 124,140 134,122 146,136"
            />
            <text x="26" y="160" fontSize="10" fontFamily="IBM Plex Mono" fill="#475569">
              CWRU: (N,1,512) · PMSM: (N,3,512)
            </text>

            <path d="M 166 96 L 210 56" stroke="#64748B" strokeWidth="1.25" fill="none" markerEnd="url(#arrowHead)" />
            <path d="M 166 138 L 210 176" stroke="#64748B" strokeWidth="1.25" fill="none" markerEnd="url(#arrowHead)" />

            {/* Stage 2A */}
            <rect x="216" y="20" width="174" height="76" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
            <text x="228" y="40" fontSize="10" fontFamily="IBM Plex Mono" fill="#2563EB">
              BRANCH A · TIME
            </text>
            <text x="228" y="59" fontSize="12.5" fontWeight="600" fontFamily="IBM Plex Sans" fill="#0F172A">
              Identity Window (512)
            </text>
            <text x="228" y="78" fontSize="10" fontFamily="IBM Plex Mono" fill="#64748B">
              Transient impact signatures
            </text>

            {/* Stage 2B */}
            <rect x="216" y="138" width="174" height="76" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
            <text x="228" y="158" fontSize="10" fontFamily="IBM Plex Mono" fill="#2563EB">
              BRANCH B · SPECTRUM
            </text>
            <text x="228" y="177" fontSize="12.5" fontWeight="600" fontFamily="IBM Plex Sans" fill="#0F172A">
              |rFFT(X)| → interp(512)
            </text>
            <text x="228" y="196" fontSize="10" fontFamily="IBM Plex Mono" fill="#64748B">
              257 bins → 512 harmonic bins
            </text>

            <line x1="390" y1="58" x2="434" y2="86" stroke="#64748B" strokeWidth="1.25" markerEnd="url(#arrowHead)" />
            <line x1="390" y1="176" x2="434" y2="148" stroke="#64748B" strokeWidth="1.25" markerEnd="url(#arrowHead)" />

            {/* Stage 3 */}
            <rect x="440" y="52" width="188" height="130" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.25" />
            <text x="452" y="73" fontSize="10" fontFamily="IBM Plex Mono" fill="#1D4ED8">
              02 · FROZEN BACKBONE
            </text>
            <text x="452" y="94" fontSize="13" fontWeight="700" fontFamily="IBM Plex Sans" fill="#0F172A">
              MantisV2 (Layer 2)
            </text>
            <text x="452" y="112" fontSize="10.5" fontFamily="IBM Plex Mono" fill="#334155">
              output_token=&quot;combined&quot;
            </text>
            <line x1="452" y1="124" x2="616" y2="124" stroke="#BFDBFE" strokeWidth="1" />
            <text x="452" y="142" fontSize="10" fontFamily="IBM Plex Mono" fill="#475569">
              Adapter: MOMENT-1-small
            </text>
            <text x="452" y="158" fontSize="10" fontFamily="IBM Plex Mono" fill="#1D4ED8">
              Concat [Z_time || Z_fft]
            </text>
            <text x="452" y="173" fontSize="10" fontFamily="IBM Plex Mono" fill="#059669">
              GPU total: 1.17 s · 0 grad steps
            </text>

            <line x1="628" y1="117" x2="664" y2="117" stroke="#2563EB" strokeWidth="1.5" markerEnd="url(#arrowBlue)" />

            {/* Stage 4 */}
            <rect x="670" y="52" width="152" height="130" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1" />
            <text x="682" y="73" fontSize="10" fontFamily="IBM Plex Mono" fill="#64748B">
              03 · ADAPTATION
            </text>
            <text x="682" y="94" fontSize="12.5" fontWeight="600" fontFamily="IBM Plex Sans" fill="#0F172A">
              CORAL Alignment
            </text>
            <text x="682" y="114" fontSize="10" fontFamily="IBM Plex Mono" fill="#334155">
              1. Split StandardScaler
            </text>
            <text x="682" y="131" fontSize="10" fontFamily="IBM Plex Mono" fill="#334155">
              2. Cs⁻¹/² · Ct¹/² (λ=1)
            </text>
            <text x="682" y="148" fontSize="10" fontFamily="IBM Plex Mono" fill="#334155">
              3. Unlabeled target Xt
            </text>
            <text x="682" y="170" fontSize="10" fontFamily="IBM Plex Mono" fill="#059669">
              Safe symmetric eigh()
            </text>

            <line x1="822" y1="117" x2="852" y2="117" stroke="#64748B" strokeWidth="1.25" markerEnd="url(#arrowHead)" />

            {/* Stage 5 */}
            <rect x="858" y="64" width="108" height="106" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
            <text x="869" y="86" fontSize="10" fontFamily="IBM Plex Mono" fill="#64748B">
              04 · HEAD
            </text>
            <text x="869" y="106" fontSize="12" fontWeight="600" fontFamily="IBM Plex Sans" fill="#0F172A">
              Logistic Reg.
            </text>
            <text x="869" y="125" fontSize="10" fontFamily="IBM Plex Mono" fill="#475569">
              5% src labels
            </text>
            <text x="869" y="144" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono" fill="#059669">
              95.20%
            </text>
            <text x="869" y="160" fontSize="9.5" fontFamily="IBM Plex Mono" fill="#64748B">
              6-task mean
            </text>
          </svg>
        </div>
      </section>

      {/* Iterative Discovery Progression Table */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Experimental Progression on CWRU Cross-Load Shift (0HP → 3HP)
            </h2>
            <p className="text-xs text-slate-500">
              Empirical evidence demonstrating why frozen dual-domain alignment outperforms 500-epoch fine-tuning
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('benchmarks')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
          >
            Inspect Full Benchmarks &amp; Ablations
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Method Stage</th>
                <th className="px-4 py-3 font-medium">Backbone</th>
                <th className="px-4 py-3 font-medium">Evaluation</th>
                <th className="px-4 py-3 font-medium text-right">Target Acc.</th>
                <th className="px-4 py-3 font-medium">Empirical Finding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {PROGRESSION_STAGES.map((row, idx) => {
                const isBest = idx === PROGRESSION_STAGES.length - 1;
                return (
                  <tr key={row.stage} className={isBest ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'}>
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                      {row.stage}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {row.backbone}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {row.evalDomain}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                        isBest ? 'text-blue-700' : 'text-slate-900'
                      }`}
                    >
                      {row.accuracy.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{row.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Navigation Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('benchmarks')}
          className="group border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-500 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <Layers className="h-4 w-4 text-blue-600" />
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Interactive Benchmarks &amp; Ablation
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Compare 1D-CNN, MOMENT-1-small, and MantisV2 across 6 CWRU transfer tasks, ablations, and 3-phase PMSM benchmarks.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('repository')}
          className="group border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-500 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <FolderGit2 className="h-4 w-4 text-blue-600" />
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Publication-Grade Repository Tree
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Inspect or export <span className="font-mono">src/motor_fd/</span>, YAML configs, pytest suite, CI workflow, CITATION.cff, and docs.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('notebook')}
          className="group border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-500 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <BookOpen className="h-4 w-4 text-blue-600" />
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Reproduction &amp; Reference Notebooks
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Inspect both <span className="font-mono">reproduce_experiments.ipynb</span> and the original executed 19-cell reference notebook.
          </p>
        </button>
      </section>
    </div>
  );
}
