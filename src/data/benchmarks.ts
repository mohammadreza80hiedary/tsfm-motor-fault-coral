export interface CwruTaskResult {
  task: string;
  sourceRpm: number;
  targetRpm: number;
  cnnMean: number;
  cnnStd: number;
  momentRawMean: number;
  momentRawStd: number;
  mantisRawMean: number;
  mantisRawStd: number;
  momentOursMean: number;
  momentOursStd: number;
  mantisOursMean: number;
  mantisOursStd: number;
}

export interface AblationStep {
  id: string;
  label: string;
  shortLabel: string;
  mean: number;
  std: number;
  deltaFromBase: number;
  components: string;
}

export interface DataEfficiencyPoint {
  fractionPct: number;
  nSamples: number;
  mantisV2Cross?: number;
  mantisV1Same?: number;
  cnnCross?: number;
}

export interface PmsmEfficiencyPoint {
  fractionPct: number;
  nSamples: number;
  cnn10Mean: number;
  cnn10Std: number;
  mantis10Mean: number;
  mantis10Std: number;
  cnn15Mean: number;
  cnn15Std: number;
  mantis15Mean: number;
  mantis15Std: number;
}

export interface PmsmCrossTask {
  task: string;
  cnnMean: number;
  cnnStd: number;
  mantisRawMean: number;
  mantisRawStd: number;
  oursMean: number;
  oursStd: number;
  fullDataBalanced?: number;
}

export interface ProgressionStage {
  stage: string;
  backbone: string;
  evalDomain: string;
  accuracy: number;
  note: string;
}

export interface CwruClassInfo {
  name: string;
  faultSize: string;
  location: string;
  ftFailureFlag?: boolean;
  note: string;
}

export const REFERENCE_NOTEBOOK_URL =
  '/assets/aistudio/Data_Efficient_Motor_Fault_0859896d.ipynb';

export const REFERENCE_NOTEBOOK_REPO_PATH =
  'notebooks/Data_Efficient_Motor_Fault.ipynb';

export const CWRU_SIX_TASKS: CwruTaskResult[] = [
  {
    task: '0HP → 1HP',
    sourceRpm: 1797,
    targetRpm: 1772,
    cnnMean: 72.53,
    cnnStd: 2.73,
    momentRawMean: 77.78,
    momentRawStd: 3.29,
    mantisRawMean: 86.51,
    mantisRawStd: 1.71,
    momentOursMean: 88.77,
    momentOursStd: 3.73,
    mantisOursMean: 97.87,
    mantisOursStd: 0.65,
  },
  {
    task: '0HP → 2HP',
    sourceRpm: 1797,
    targetRpm: 1750,
    cnnMean: 74.66,
    cnnStd: 2.45,
    momentRawMean: 80.2,
    momentRawStd: 3.06,
    mantisRawMean: 86.02,
    mantisRawStd: 3.01,
    momentOursMean: 87.33,
    momentOursStd: 1.59,
    mantisOursMean: 95.53,
    mantisOursStd: 0.71,
  },
  {
    task: '0HP → 3HP',
    sourceRpm: 1797,
    targetRpm: 1730,
    cnnMean: 71.66,
    cnnStd: 2.87,
    momentRawMean: 45.74,
    momentRawStd: 1.84,
    mantisRawMean: 80.67,
    mantisRawStd: 3.55,
    momentOursMean: 81.33,
    momentOursStd: 0.92,
    mantisOursMean: 94.35,
    mantisOursStd: 0.66,
  },
  {
    task: '3HP → 0HP',
    sourceRpm: 1730,
    targetRpm: 1797,
    cnnMean: 50.05,
    cnnStd: 1.65,
    momentRawMean: 67.73,
    momentRawStd: 1.78,
    mantisRawMean: 78.29,
    mantisRawStd: 2.06,
    momentOursMean: 79.72,
    momentOursStd: 2.53,
    mantisOursMean: 90.65,
    mantisOursStd: 0.92,
  },
  {
    task: '3HP → 1HP',
    sourceRpm: 1730,
    targetRpm: 1772,
    cnnMean: 60.43,
    cnnStd: 2.93,
    momentRawMean: 72.82,
    momentRawStd: 0.82,
    mantisRawMean: 85.2,
    mantisRawStd: 0.81,
    momentOursMean: 83.56,
    momentOursStd: 1.44,
    mantisOursMean: 94.1,
    mantisOursStd: 1.06,
  },
  {
    task: '3HP → 2HP',
    sourceRpm: 1730,
    targetRpm: 1750,
    cnnMean: 63.26,
    cnnStd: 3.16,
    momentRawMean: 77.98,
    momentRawStd: 0.3,
    mantisRawMean: 86.8,
    mantisRawStd: 0.76,
    momentOursMean: 87.95,
    momentOursStd: 1.36,
    mantisOursMean: 98.69,
    mantisOursStd: 0.77,
  },
];

export const CWRU_MEANS = {
  cnn: 65.43,
  momentRaw: 70.38,
  mantisRaw: 83.92,
  momentOurs: 84.78,
  mantisOurs: 95.2,
};

export const ABLATION_0HP_3HP: AblationStep[] = [
  {
    id: 'time_only',
    label: 'Time Only (Frozen MantisV2)',
    shortLabel: 'Time Only',
    mean: 80.67,
    std: 3.55,
    deltaFromBase: 0,
    components: 'Raw 512-pt vibration embeddings',
  },
  {
    id: 'fft_only',
    label: 'FFT Only (Frozen MantisV2)',
    shortLabel: 'FFT Only',
    mean: 83.95,
    std: 0.47,
    deltaFromBase: 3.28,
    components: 'Linearly interpolated 512-pt |rfft| embeddings',
  },
  {
    id: 'time_fft',
    label: 'Time + FFT (No CORAL)',
    shortLabel: 'Time + FFT',
    mean: 83.95,
    std: 1.82,
    deltaFromBase: 3.28,
    components: 'Concatenated dual-domain without alignment',
  },
  {
    id: 'time_coral',
    label: 'Time + CORAL (reg = 1.0)',
    shortLabel: 'Time + CORAL',
    mean: 88.53,
    std: 0.88,
    deltaFromBase: 7.86,
    components: 'Second-order covariance alignment on Time embeddings',
  },
  {
    id: 'full',
    label: 'Time + FFT + CORAL (Full Method)',
    shortLabel: 'Full Method',
    mean: 94.35,
    std: 0.66,
    deltaFromBase: 13.68,
    components: 'Dual-domain concat + eigen-whitening CORAL + LR',
  },
];

export const CWRU_DATA_EFFICIENCY: DataEfficiencyPoint[] = [
  { fractionPct: 2, nSamples: 56, mantisV1Same: 80.69, mantisV2Cross: 92.51 },
  { fractionPct: 5, nSamples: 142, mantisV1Same: 81.67, mantisV2Cross: 94.96, cnnCross: 74.45 },
  { fractionPct: 10, nSamples: 284, mantisV1Same: 85.42, mantisV2Cross: 94.96 },
  { fractionPct: 50, nSamples: 1422, mantisV1Same: 93.47, mantisV2Cross: 95.45 },
  { fractionPct: 100, nSamples: 2845, mantisV1Same: 94.17, mantisV2Cross: 94.35, cnnCross: 81.2 },
];

export const PROGRESSION_STAGES: ProgressionStage[] = [
  {
    stage: 'Frozen Mantis-8M (Cross)',
    backbone: 'paris-noah/Mantis-8M (256-d)',
    evalDomain: '0HP → 3HP',
    accuracy: 78.99,
    note: 'Baseline frozen V1 features with source StandardScaler',
  },
  {
    stage: 'Fine-Tuned Mantis-8M (500 ep)',
    backbone: 'paris-noah/Mantis-8M',
    evalDomain: '0HP → 3HP (20m 55s)',
    accuracy: 79.48,
    note: '99.17% in-domain, but overfits source load (macro F1 0.69)',
  },
  {
    stage: 'MantisV2 Source Scaling',
    backbone: 'paris-noah/MantisV2 (layer 2)',
    evalDomain: '0HP → 3HP',
    accuracy: 73.83,
    note: '99.44% in-domain; raw cross-load suffers covariate shift',
  },
  {
    stage: 'MantisV2 Independent Target Scaling',
    backbone: 'paris-noah/MantisV2',
    evalDomain: '0HP → 3HP',
    accuracy: 86.61,
    note: 'First-order target mean/variance normalization (+12.78%)',
  },
  {
    stage: 'MantisV2 Time + CORAL',
    backbone: 'paris-noah/MantisV2',
    evalDomain: '0HP → 3HP',
    accuracy: 87.1,
    note: 'Second-order covariance alignment (reg = 1.0)',
  },
  {
    stage: 'MantisV2 Time + FFT + CORAL',
    backbone: 'paris-noah/MantisV2',
    evalDomain: '0HP → 3HP (1.17 s GPU)',
    accuracy: 94.35,
    note: 'Dual-domain spectral + temporal features with CORAL',
  },
];

export const PMSM_EFFICIENCY: PmsmEfficiencyPoint[] = [
  {
    fractionPct: 2,
    nSamples: 38,
    cnn10Mean: 48.96,
    cnn10Std: 4.09,
    mantis10Mean: 60.42,
    mantis10Std: 3.41,
    cnn15Mean: 86.67,
    cnn15Std: 0.9,
    mantis15Mean: 85.35,
    mantis15Std: 1.97,
  },
  {
    fractionPct: 5,
    nSamples: 96,
    cnn10Mean: 66.32,
    cnn10Std: 1.54,
    mantis10Mean: 72.29,
    mantis10Std: 1.79,
    cnn15Mean: 88.54,
    cnn15Std: 0.9,
    mantis15Mean: 91.46,
    mantis15Std: 0.45,
  },
  {
    fractionPct: 10,
    nSamples: 192,
    cnn10Mean: 72.92,
    cnn10Std: 2.45,
    mantis10Mean: 75.83,
    mantis10Std: 1.79,
    cnn15Mean: 94.17,
    cnn15Std: 0.29,
    mantis15Mean: 94.51,
    mantis15Std: 0.26,
  },
  {
    fractionPct: 50,
    nSamples: 960,
    cnn10Mean: 81.46,
    cnn10Std: 1.39,
    mantis10Mean: 88.47,
    mantis10Std: 0.64,
    cnn15Mean: 96.32,
    cnn15Std: 1.39,
    mantis15Mean: 97.78,
    mantis15Std: 0.1,
  },
];

export const PMSM_CROSS_MACHINE: PmsmCrossTask[] = [
  {
    task: '1.0 kW → 1.5 kW',
    cnnMean: 43.75,
    cnnStd: 0.0,
    mantisRawMean: 40.04,
    mantisRawStd: 4.04,
    oursMean: 50.72,
    oursStd: 6.37,
    fullDataBalanced: 53.79,
  },
  {
    task: '1.5 kW → 1.0 kW',
    cnnMean: 43.75,
    cnnStd: 0.0,
    mantisRawMean: 43.75,
    mantisRawStd: 0.0,
    oursMean: 45.29,
    oursStd: 1.57,
  },
];

export const CWRU_14_CLASSES: CwruClassInfo[] = [
  { name: '0.007-Ball', faultSize: '0.007"', location: 'Ball', ftFailureFlag: true, note: 'Fine-tuned Mantis-8M collapsed to 0.00 F1 under 3HP shift' },
  { name: '0.007-InnerRace', faultSize: '0.007"', location: 'Inner Race', note: 'Stable under load shift' },
  { name: '0.007-OuterRace12', faultSize: '0.007"', location: 'Outer Race (12 o\'clock)', note: 'Orthogonal load zone' },
  { name: '0.007-OuterRace3', faultSize: '0.007"', location: 'Outer Race (3 o\'clock)', note: 'Orthogonal load zone' },
  { name: '0.007-OuterRace6', faultSize: '0.007"', location: 'Outer Race (6 o\'clock)', note: 'Centered in load zone' },
  { name: '0.014-Ball', faultSize: '0.014"', location: 'Ball', note: 'Moderate ball spalling' },
  { name: '0.014-InnerRace', faultSize: '0.014"', location: 'Inner Race', ftFailureFlag: true, note: 'Fine-tuned Mantis-8M collapsed to 0.00 F1 under 3HP shift' },
  { name: '0.014-OuterRace6', faultSize: '0.014"', location: 'Outer Race (6 o\'clock)', note: 'Moderate outer race fault' },
  { name: '0.021-Ball', faultSize: '0.021"', location: 'Ball', note: 'Severe ball fault' },
  { name: '0.021-InnerRace', faultSize: '0.021"', location: 'Inner Race', note: 'Severe inner race fault' },
  { name: '0.021-OuterRace12', faultSize: '0.021"', location: 'Outer Race (12 o\'clock)', ftFailureFlag: true, note: 'Fine-tuned Mantis-8M collapsed to 0.00 F1 under 3HP shift' },
  { name: '0.021-OuterRace3', faultSize: '0.021"', location: 'Outer Race (3 o\'clock)', note: 'Severe outer race fault' },
  { name: '0.021-OuterRace6', faultSize: '0.021"', location: 'Outer Race (6 o\'clock)', note: 'Severe load-zone fault' },
  { name: 'Normal', faultSize: 'Healthy', location: 'Baseline', note: 'Reference healthy bearing signature' },
];
