import { useState } from 'react';
import {
  ABLATION_0HP_3HP,
  CWRU_14_CLASSES,
  CWRU_DATA_EFFICIENCY,
  CWRU_MEANS,
  CWRU_SIX_TASKS,
  PMSM_CROSS_MACHINE,
  PMSM_EFFICIENCY,
} from '../data/benchmarks';

type DatasetPanel = 'cwru' | 'ablation' | 'pmsm' | 'classes';

export default function BenchmarksSection() {
  const [panel, setPanel] = useState<DatasetPanel>('cwru');
  const [hoveredTask, setHoveredTask] = useState<number | null>(null);
  const [pmsmMotor, setPmsmMotor] = useState<'1.0kW' | '1.5kW'>('1.0kW');
  const [hoveredEffIdx, setHoveredEffIdx] = useState<number | null>(null);

  // SVG layout helpers for CWRU 6-Task Grouped Bar Chart
  const chartW = 860;
  const chartH = 290;
  const padL = 48;
  const padR = 20;
  const padT = 20;
  const padB = 46;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const yMin = 35;
  const yMax = 102;
  const yScale = (val: number) => padT + plotH - ((val - yMin) / (yMax - yMin)) * plotH;

  const seriesMeta = [
    { key: 'cnnMean' as const, stdKey: 'cnnStd' as const, label: '1D-CNN (Scratch)', color: '#94A3B8' },
    { key: 'momentRawMean' as const, stdKey: 'momentRawStd' as const, label: 'MOMENT Raw', color: '#F59E0B' },
    { key: 'mantisRawMean' as const, stdKey: 'mantisRawStd' as const, label: 'MantisV2 Raw', color: '#60A5FA' },
    { key: 'momentOursMean' as const, stdKey: 'momentOursStd' as const, label: 'MOMENT + Ours', color: '#D97706' },
    { key: 'mantisOursMean' as const, stdKey: 'mantisOursStd' as const, label: 'MantisV2 + Ours', color: '#2563EB' },
  ];

  // Log-x helper for Data Efficiency Line Chart
  const effW = 720;
  const effH = 250;
  const ePadL = 48;
  const ePadR = 24;
  const ePadT = 20;
  const ePadB = 40;
  const ePlotW = effW - ePadL - ePadR;
  const ePlotH = effH - ePadT - ePadB;

  const xLogCwru = (pct: number) => {
    const minL = Math.log10(2);
    const maxL = Math.log10(100);
    return ePadL + ((Math.log10(pct) - minL) / (maxL - minL)) * ePlotW;
  };
  const yCwruEff = (acc: number) => ePadT + ePlotH - ((acc - 68) / (100 - 68)) * ePlotH;

  const xLogPmsm = (pct: number) => {
    const minL = Math.log10(2);
    const maxL = Math.log10(50);
    return ePadL + ((Math.log10(pct) - minL) / (maxL - minL)) * ePlotW;
  };
  const yPmsmEff = (acc: number) => ePadT + ePlotH - ((acc - 40) / (102 - 40)) * ePlotH;

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Empirical Benchmarks &amp; Ablation Analysis
          </h1>
          <p className="text-xs text-slate-500">
            Exact mean ± std measurements reproduced across 3 random seeds (42, 0, 1) from the reference notebook
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 border border-slate-200 bg-slate-50 p-1">
          {(
            [
              { id: 'cwru', label: 'CWRU 6-Task' },
              { id: 'ablation', label: 'Ablation & Efficiency' },
              { id: 'pmsm', label: '3-Phase PMSM' },
              { id: 'classes', label: '14 CWRU Classes' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPanel(item.id)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                panel === item.id
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 border border-transparent'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* PANEL 1: CWRU 6-TASK CROSS-CONDITION */}
      {panel === 'cwru' && (
        <div className="space-y-6">
          <div className="border border-slate-200 bg-white p-5">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  CWRU Cross-Condition Bearing Transfer (5% Labeled Source Data · ~142 Samples)
                </h2>
                <p className="font-mono text-[11px] text-slate-500">
                  Hover any transfer group for exact mean ± std · Error bars show ±1 SD across seeds [42, 0, 1]
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-slate-600">
                {seriesMeta.map((s) => (
                  <span key={s.key} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className="inline-block h-2.5 w-2.5" style={{ backgroundColor: s.color }} />
                    {s.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full min-w-[700px] h-auto cursor-crosshair"
                role="img"
                aria-label="Grouped bar chart of CWRU 6-task cross-condition accuracy"
              >
                {/* Horizontal gridlines */}
                {[40, 50, 60, 70, 80, 90, 100].map((tick) => {
                  const y = yScale(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke={tick === 100 ? '#CBD5E1' : '#E2E8F0'}
                        strokeDasharray={tick === 100 ? undefined : '2 3'}
                      />
                      <text
                        x={padL - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        fontSize="10"
                        fontFamily="IBM Plex Mono"
                        fill="#64748B"
                      >
                        {tick}%
                      </text>
                    </g>
                  );
                })}

                {/* Task groups */}
                {CWRU_SIX_TASKS.map((row, gIdx) => {
                  const groupW = plotW / CWRU_SIX_TASKS.length;
                  const gx = padL + gIdx * groupW;
                  const barW = 16;
                  const gap = 3;
                  const totalBarsW = seriesMeta.length * barW + (seriesMeta.length - 1) * gap;
                  const startX = gx + (groupW - totalBarsW) / 2;
                  const isHovered = hoveredTask === gIdx;

                  return (
                    <g
                      key={row.task}
                      onMouseEnter={() => setHoveredTask(gIdx)}
                      onMouseLeave={() => setHoveredTask(null)}
                    >
                      <rect
                        x={gx + 4}
                        y={padT}
                        width={groupW - 8}
                        height={plotH}
                        fill={isHovered ? '#F8FAFC' : 'transparent'}
                      />
                      {seriesMeta.map((s, bIdx) => {
                        const val = row[s.key];
                        const std = row[s.stdKey];
                        const bx = startX + bIdx * (barW + gap);
                        const by = yScale(val);
                        const bh = padT + plotH - by;
                        const errTop = yScale(Math.min(100.5, val + std));
                        const errBot = yScale(Math.max(yMin, val - std));

                        return (
                          <g key={s.key}>
                            <rect
                              x={bx}
                              y={by}
                              width={barW}
                              height={Math.max(0, bh)}
                              fill={s.color}
                              opacity={hoveredTask === null || isHovered ? 1 : 0.45}
                            />
                            {/* Error bar */}
                            <line
                              x1={bx + barW / 2}
                              y1={errTop}
                              x2={bx + barW / 2}
                              y2={errBot}
                              stroke="#0F172A"
                              strokeWidth="1"
                            />
                            <line
                              x1={bx + barW / 2 - 3}
                              y1={errTop}
                              x2={bx + barW / 2 + 3}
                              y2={errTop}
                              stroke="#0F172A"
                              strokeWidth="1"
                            />
                            <line
                              x1={bx + barW / 2 - 3}
                              y1={errBot}
                              x2={bx + barW / 2 + 3}
                              y2={errBot}
                              stroke="#0F172A"
                              strokeWidth="1"
                            />
                          </g>
                        );
                      })}

                      <text
                        x={gx + groupW / 2}
                        y={chartH - 22}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={isHovered ? '600' : '500'}
                        fontFamily="IBM Plex Mono"
                        fill={isHovered ? '#0F172A' : '#334155'}
                      >
                        {row.task}
                      </text>
                      <text
                        x={gx + groupW / 2}
                        y={chartH - 8}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontFamily="IBM Plex Mono"
                        fill="#94A3B8"
                      >
                        {row.sourceRpm}→{row.targetRpm}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Live HUD readout strip for hovered task */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 font-mono text-xs text-slate-600">
              {hoveredTask !== null ? (
                <>
                  <span className="font-semibold text-slate-900">
                    SELECTED: {CWRU_SIX_TASKS[hoveredTask].task} ({CWRU_SIX_TASKS[hoveredTask].sourceRpm} →{' '}
                    {CWRU_SIX_TASKS[hoveredTask].targetRpm} RPM)
                  </span>
                  <span className="tabular-nums">
                    CNN {CWRU_SIX_TASKS[hoveredTask].cnnMean.toFixed(2)}% · MOMENT+Ours{' '}
                    {CWRU_SIX_TASKS[hoveredTask].momentOursMean.toFixed(2)}% ·{' '}
                    <strong className="text-blue-700">
                      MantisV2+Ours {CWRU_SIX_TASKS[hoveredTask].mantisOursMean.toFixed(2)} ±{' '}
                      {CWRU_SIX_TASKS[hoveredTask].mantisOursStd.toFixed(2)}%
                    </strong>
                  </span>
                </>
              ) : (
                <>
                  <span>6-TASK MEAN SUMMARY (5% LABELED)</span>
                  <span className="tabular-nums">
                    1D-CNN {CWRU_MEANS.cnn.toFixed(2)}% · MOMENT Raw {CWRU_MEANS.momentRaw.toFixed(2)}% ·
                    MOMENT+Ours {CWRU_MEANS.momentOurs.toFixed(2)}% ·{' '}
                    <strong className="text-blue-700">MantisV2+Ours {CWRU_MEANS.mantisOurs.toFixed(2)}%</strong>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Exact Tabular Matrix */}
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Transfer Task</th>
                  <th className="px-4 py-3 font-medium text-right">1D-CNN Scratch</th>
                  <th className="px-4 py-3 font-medium text-right">MOMENT Raw</th>
                  <th className="px-4 py-3 font-medium text-right">MantisV2 Raw</th>
                  <th className="px-4 py-3 font-medium text-right">MOMENT + Ours</th>
                  <th className="px-4 py-3 font-medium text-right text-blue-700">MantisV2 + Ours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                {CWRU_SIX_TASKS.map((row, idx) => (
                  <tr
                    key={row.task}
                    onMouseEnter={() => setHoveredTask(idx)}
                    onMouseLeave={() => setHoveredTask(null)}
                    className={hoveredTask === idx ? 'bg-blue-50/40' : 'hover:bg-slate-50/70'}
                  >
                    <td className="px-4 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                      {row.task}{' '}
                      <span className="font-normal text-slate-400">
                        ({row.sourceRpm}→{row.targetRpm})
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-600">
                      {row.cnnMean.toFixed(2)} ± {row.cnnStd.toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-600">
                      {row.momentRawMean.toFixed(2)} ± {row.momentRawStd.toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-700">
                      {row.mantisRawMean.toFixed(2)} ± {row.mantisRawStd.toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-right text-amber-700 font-medium">
                      {row.momentOursMean.toFixed(2)} ± {row.momentOursStd.toFixed(2)}%
                    </td>
                    <td className="px-4 py-2.5 text-right text-blue-700 font-semibold">
                      {row.mantisOursMean.toFixed(2)} ± {row.mantisOursStd.toFixed(2)}%
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-semibold text-slate-900">
                  <td className="px-4 py-3">Mean Across 6 Tasks</td>
                  <td className="px-4 py-3 text-right">{CWRU_MEANS.cnn.toFixed(2)}%</td>
                  <td className="px-4 py-3 text-right">{CWRU_MEANS.momentRaw.toFixed(2)}%</td>
                  <td className="px-4 py-3 text-right">{CWRU_MEANS.mantisRaw.toFixed(2)}%</td>
                  <td className="px-4 py-3 text-right text-amber-700">{CWRU_MEANS.momentOurs.toFixed(2)}%</td>
                  <td className="px-4 py-3 text-right text-blue-700">{CWRU_MEANS.mantisOurs.toFixed(2)}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PANEL 2: ABLATION & DATA EFFICIENCY */}
      {panel === 'ablation' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Ablation Card */}
          <div className="border border-slate-200 bg-white p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Component Ablation Study (0HP → 3HP · 5% Labeled · 3 Seeds)
              </h2>
              <p className="text-xs text-slate-500">
                Synergy between dual-domain spectral features and second-order CORAL alignment
              </p>
            </div>

            <div className="space-y-3 pt-1">
              {ABLATION_0HP_3HP.map((step, i) => {
                const isFull = i === ABLATION_0HP_3HP.length - 1;
                const widthPct = ((step.mean - 70) / (100 - 70)) * 100;
                return (
                  <div key={step.id} className="space-y-1">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className={isFull ? 'font-semibold text-slate-900' : 'text-slate-700'}>
                        {step.label}
                      </span>
                      <span className="font-mono tabular-nums text-slate-900">
                        <strong className={isFull ? 'text-blue-700' : ''}>{step.mean.toFixed(2)}%</strong>{' '}
                        <span className="text-slate-400">± {step.std.toFixed(2)}</span>
                        {step.deltaFromBase > 0 && (
                          <span className="ml-2 text-emerald-700">+{step.deltaFromBase.toFixed(2)}</span>
                        )}
                      </span>
                    </div>
                    <div className="h-5 w-full bg-slate-100 border border-slate-200 relative">
                      <div
                        className={`h-full ${isFull ? 'bg-blue-600' : 'bg-slate-400'}`}
                        style={{ width: `${Math.max(4, Math.min(100, widthPct))}%` }}
                      />
                    </div>
                    <p className="font-mono text-[11px] text-slate-500">{step.components}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CWRU Data Efficiency Curve */}
          <div className="border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  CWRU Label Efficiency Curve (2% to 100% Training Labels)
                </h2>
                <p className="text-xs text-slate-500">
                  MantisV2+Time+FFT+CORAL (Cross 0HP→3HP) vs Frozen Mantis-8M (Same 0HP) &amp; 1D-CNN
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <svg
                viewBox={`0 0 ${effW} ${effH}`}
                className="w-full min-w-[460px] h-auto cursor-crosshair"
                role="img"
                aria-label="CWRU label efficiency curve across 2% to 100% labeled samples"
              >
                {[70, 75, 80, 85, 90, 95, 100].map((v) => {
                  const y = yCwruEff(v);
                  return (
                    <g key={v}>
                      <line x1={ePadL} y1={y} x2={effW - ePadR} y2={y} stroke="#E2E8F0" strokeDasharray="2 3" />
                      <text x={ePadL - 8} y={y + 3.5} textAnchor="end" fontSize="10" fontFamily="IBM Plex Mono" fill="#64748B">
                        {v}%
                      </text>
                    </g>
                  );
                })}

                {/* X ticks */}
                {CWRU_DATA_EFFICIENCY.map((pt, idx) => {
                  const x = xLogCwru(pt.fractionPct);
                  return (
                    <g key={pt.fractionPct}>
                      <line x1={x} y1={ePadT} x2={x} y2={ePadT + ePlotH} stroke={hoveredEffIdx === idx ? '#94A3B8' : '#F1F5F9'} />
                      <text x={x} y={effH - 18} textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill="#334155">
                        {pt.fractionPct}%
                      </text>
                      <text x={x} y={effH - 5} textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono" fill="#94A3B8">
                        n={pt.nSamples}
                      </text>
                    </g>
                  );
                })}

                {/* MantisV2 Cross Curve */}
                <polyline
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2.25"
                  points={CWRU_DATA_EFFICIENCY.map(
                    (pt) => `${xLogCwru(pt.fractionPct)},${yCwruEff(pt.mantisV2Cross ?? 90)}`
                  ).join(' ')}
                />

                {/* Mantis-8M Same-Condition Curve */}
                <polyline
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.75"
                  strokeDasharray="5 4"
                  points={CWRU_DATA_EFFICIENCY.map(
                    (pt) => `${xLogCwru(pt.fractionPct)},${yCwruEff(pt.mantisV1Same ?? 80)}`
                  ).join(' ')}
                />

                {/* 1D-CNN Scratch Cross points (5% and 100%) */}
                <line
                  x1={xLogCwru(5)}
                  y1={yCwruEff(74.45)}
                  x2={xLogCwru(100)}
                  y2={yCwruEff(81.2)}
                  stroke="#DC2626"
                  strokeWidth="1.5"
                  strokeDasharray="2 3"
                />

                {CWRU_DATA_EFFICIENCY.map((pt, idx) => {
                  const x = xLogCwru(pt.fractionPct);
                  return (
                    <g
                      key={`pts-${pt.fractionPct}`}
                      onMouseEnter={() => setHoveredEffIdx(idx)}
                      onMouseLeave={() => setHoveredEffIdx(null)}
                    >
                      <rect x={x - 18} y={ePadT} width={36} height={ePlotH} fill="transparent" />
                      {pt.mantisV2Cross !== undefined && (
                        <circle cx={x} cy={yCwruEff(pt.mantisV2Cross)} r={hoveredEffIdx === idx ? 5 : 3.5} fill="#2563EB" />
                      )}
                      {pt.mantisV1Same !== undefined && (
                        <circle cx={x} cy={yCwruEff(pt.mantisV1Same)} r={hoveredEffIdx === idx ? 4.5 : 3} fill="#64748B" />
                      )}
                      {pt.cnnCross !== undefined && (
                        <rect
                          x={x - 3.5}
                          y={yCwruEff(pt.cnnCross) - 3.5}
                          width={7}
                          height={7}
                          fill="#DC2626"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 font-mono text-[11px] text-slate-600">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-4 bg-blue-600" />
                  MantisV2+Ours (Cross 0→3HP)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-slate-500" />
                  Mantis-8M (Same 0HP)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 bg-red-600" />
                  1D-CNN (Cross)
                </span>
              </div>
              {hoveredEffIdx !== null && (
                <span className="font-semibold text-blue-700 tabular-nums">
                  {CWRU_DATA_EFFICIENCY[hoveredEffIdx].fractionPct}% (n=
                  {CWRU_DATA_EFFICIENCY[hoveredEffIdx].nSamples}): MantisV2{' '}
                  {CWRU_DATA_EFFICIENCY[hoveredEffIdx].mantisV2Cross?.toFixed(2)}%
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PANEL 3: 3-PHASE PMSM CURRENT BENCHMARKS */}
      {panel === 'pmsm' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* PMSM In-Domain Efficiency Chart */}
            <div className="border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    3-Phase PMSM Data Efficiency ({pmsmMotor} Motor)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Dataset <span className="font-mono">dydyd/current_vibration</span> · 100kHz→10kHz · (2400, 3, 512) · 3 classes
                  </p>
                </div>
                <div className="flex border border-slate-200 bg-slate-50 p-0.5">
                  {(['1.0kW', '1.5kW'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPmsmMotor(m)}
                      className={`px-2.5 py-1 font-mono text-xs cursor-pointer ${
                        pmsmMotor === m ? 'bg-white text-slate-900 font-semibold border border-slate-200' : 'text-slate-500'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <svg viewBox={`0 0 ${effW} ${effH}`} className="w-full min-w-[440px] h-auto">
                  {[45, 55, 65, 75, 85, 95, 100].map((v) => {
                    const y = yPmsmEff(v);
                    return (
                      <g key={v}>
                        <line x1={ePadL} y1={y} x2={effW - ePadR} y2={y} stroke="#E2E8F0" strokeDasharray="2 3" />
                        <text x={ePadL - 8} y={y + 3.5} textAnchor="end" fontSize="10" fontFamily="IBM Plex Mono" fill="#64748B">
                          {v}%
                        </text>
                      </g>
                    );
                  })}

                  {PMSM_EFFICIENCY.map((pt) => {
                    const x = xLogPmsm(pt.fractionPct);
                    return (
                      <g key={pt.fractionPct}>
                        <text x={x} y={effH - 18} textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill="#334155">
                          {pt.fractionPct}%
                        </text>
                        <text x={x} y={effH - 5} textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono" fill="#94A3B8">
                          n={pt.nSamples}
                        </text>
                      </g>
                    );
                  })}

                  <polyline
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.25"
                    points={PMSM_EFFICIENCY.map((pt) => {
                      const val = pmsmMotor === '1.0kW' ? pt.mantis10Mean : pt.mantis15Mean;
                      return `${xLogPmsm(pt.fractionPct)},${yPmsmEff(val)}`;
                    }).join(' ')}
                  />
                  <polyline
                    fill="none"
                    stroke="#64748B"
                    strokeWidth="1.75"
                    strokeDasharray="5 4"
                    points={PMSM_EFFICIENCY.map((pt) => {
                      const val = pmsmMotor === '1.0kW' ? pt.cnn10Mean : pt.cnn15Mean;
                      return `${xLogPmsm(pt.fractionPct)},${yPmsmEff(val)}`;
                    }).join(' ')}
                  />

                  {PMSM_EFFICIENCY.map((pt) => {
                    const x = xLogPmsm(pt.fractionPct);
                    const mv = pmsmMotor === '1.0kW' ? pt.mantis10Mean : pt.mantis15Mean;
                    const cv = pmsmMotor === '1.0kW' ? pt.cnn10Mean : pt.cnn15Mean;
                    return (
                      <g key={`p-${pt.fractionPct}`}>
                        <circle cx={x} cy={yPmsmEff(mv)} r="4" fill="#2563EB" />
                        <text x={x} y={yPmsmEff(mv) - 9} textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono" fill="#1D4ED8">
                          {mv.toFixed(1)}%
                        </text>
                        <circle cx={x} cy={yPmsmEff(cv)} r="3.5" fill="#64748B" />
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 font-mono text-[11px] text-slate-600">
                <span>1.0 kW Full (80/20 balanced LR): 92.92% (Healthy 0.91 · Inter-turn 0.94 · Inter-coil 0.92 F1)</span>
              </div>
            </div>

            {/* PMSM Cross-Machine Honest Limitation Table */}
            <div className="border border-slate-200 bg-white p-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Cross-Machine PMSM Transfer (5% Labeled · 3 Seeds)
                </h2>
                <p className="text-xs text-slate-500">
                  Transfer across physically distinct 1.0 kW and 1.5 kW stator windings
                </p>
              </div>

              <div className="overflow-x-auto border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5">Transfer</th>
                      <th className="px-3 py-2.5 text-right">1D-CNN</th>
                      <th className="px-3 py-2.5 text-right">MantisV2 Raw</th>
                      <th className="px-3 py-2.5 text-right text-blue-700">Ours (Time+FFT+CORAL)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                    {PMSM_CROSS_MACHINE.map((r) => (
                      <tr key={r.task}>
                        <td className="px-3 py-2.5 font-semibold text-slate-900">{r.task}</td>
                        <td className="px-3 py-2.5 text-right text-slate-600">
                          {r.cnnMean.toFixed(2)} ± {r.cnnStd.toFixed(2)}%
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600">
                          {r.mantisRawMean.toFixed(2)} ± {r.mantisRawStd.toFixed(2)}%
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-blue-700">
                          {r.oursMean.toFixed(2)} ± {r.oursStd.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border border-amber-200 bg-amber-50/70 p-4 space-y-1.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-amber-800">
                  Empirical Scope &amp; Scientific Limitation
                </p>
                <p className="text-xs leading-relaxed text-amber-950">
                  Even with 100% balanced training + CORAL on <span className="font-mono">1.0 kW → 1.5 kW</span>,
                  accuracy reaches <span className="font-mono font-semibold">53.79%</span> (outperforming 43.75% majority-class
                  CNN collapse). Cross-machine electrical current transfer introduces severe impedance and
                  harmonic distribution shifts compared to cross-load mechanical vibration on the same rig.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PANEL 4: 14 CWRU CLASSES & FINE-TUNING FAILURE MODES */}
      {panel === 'classes' && (
        <div className="border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                CWRU 14-Class Bearing Taxonomy &amp; Fine-Tuning Collapse Modes
              </h2>
              <p className="text-xs text-slate-500">
                12DriveEndFault (window=512, seed=42) · 0HP Train: 2,845 windows · 0HP Test: 720 · 3HP Target: 814
              </p>
            </div>
            <span className="font-mono text-xs text-rose-700">
              ▲ 3 classes suffered 0.00 F1 under 500-ep Mantis-8M fine-tuning
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Class Label</th>
                  <th className="px-4 py-2.5">Defect Diameter</th>
                  <th className="px-4 py-2.5">Component Location</th>
                  <th className="px-4 py-2.5">Cross-Load Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {CWRU_14_CLASSES.map((c) => (
                  <tr key={c.name} className={c.ftFailureFlag ? 'bg-rose-50/40' : 'hover:bg-slate-50/60'}>
                    <td className="px-4 py-2.5 font-mono font-medium text-slate-900">{c.name}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-600">{c.faultSize}</td>
                    <td className="px-4 py-2.5 text-slate-700">{c.location}</td>
                    <td className={`px-4 py-2.5 ${c.ftFailureFlag ? 'text-rose-700 font-medium' : 'text-slate-500'}`}>
                      {c.note}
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
}
