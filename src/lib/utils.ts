import type { AppData, Person } from './types';

export function exportData(data: AppData): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `friends-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseMassImport(text: string, groupIds: string[]): Omit<Person, 'id'>[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      // Optional format: "Name; 14" for custom rhythm
      const parts = line.split(';');
      const name = parts[0].trim();
      const rhythmDays = parts[1] ? parseInt(parts[1].trim(), 10) : 30;
      return {
        name,
        note: '',
        groupIds,
        rhythmDays: isNaN(rhythmDays) || rhythmDays < 1 ? 30 : rhythmDays,
      };
    });
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
