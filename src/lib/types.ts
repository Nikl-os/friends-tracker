export type Group = {
  id: string;
  name: string;
  emoji: string;
  color: string; // hex
};

export type Person = {
  id: string;
  name: string;
  note: string;
  groupIds: string[];
  rhythmDays: number;
  birthday?: string; // "MM-DD"
  closeness?: number; // 1–10, wie eng die Beziehung ist
};

export type MeetingType = 'getroffen' | 'telefoniert' | 'geschrieben';

export type Meeting = {
  id: string;
  date: string; // ISO date "YYYY-MM-DD"
  personIds: string[];
  type: MeetingType;
  activity?: string;
  depth?: number; // 1–10, Intensität/Tiefe des Treffens
};

export type AppData = {
  groups: Group[];
  persons: Person[];
  meetings: Meeting[];
};

export const MEETING_TYPE_LABELS: Record<MeetingType, string> = {
  getroffen: 'Getroffen',
  telefoniert: 'Telefoniert',
  geschrieben: 'Geschrieben',
};

export const MEETING_TYPE_EMOJI: Record<MeetingType, string> = {
  getroffen: 'handshake',
  telefoniert: 'phone',
  geschrieben: 'message-circle',
};

export const GROUP_COLOR_PRESETS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#06b6d4',
  '#3b82f6', '#78716c',
];
