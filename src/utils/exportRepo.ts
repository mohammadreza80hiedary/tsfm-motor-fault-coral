import JSZip from 'jszip';
import { REFERENCE_NOTEBOOK_URL } from '../data/benchmarks';
import { REPO_FILES, REPO_NAME, RepoFile } from '../data/repoFiles';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadReferenceNotebook(): Promise<void> {
  const res = await fetch(REFERENCE_NOTEBOOK_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch reference notebook (${res.status})`);
  }
  const blob = await res.blob();
  triggerDownload(blob, 'Data_Efficient_Motor_Fault.ipynb');
}

export async function downloadSingleFile(file: RepoFile): Promise<void> {
  if (file.isReferenceNotebook) {
    await downloadReferenceNotebook();
    return;
  }
  const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
  triggerDownload(blob, file.name);
}

export async function downloadRepositoryZip(): Promise<{ fileCount: number }> {
  const zip = new JSZip();
  const root = zip.folder(REPO_NAME);
  if (!root) {
    throw new Error('Could not initialize ZIP root folder');
  }

  let count = 0;
  for (const file of REPO_FILES) {
    if (file.isReferenceNotebook) {
      const res = await fetch(REFERENCE_NOTEBOOK_URL);
      if (!res.ok) {
        throw new Error(`Could not include reference notebook (${res.status})`);
      }
      const text = await res.text();
      root.file(file.path, text);
      count += 1;
    } else {
      root.file(file.path, file.content);
      count += 1;
    }
  }

  const archiveBlob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(archiveBlob, `${REPO_NAME}.zip`);
  return { fileCount: count };
}
