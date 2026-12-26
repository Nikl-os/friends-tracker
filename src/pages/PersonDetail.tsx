import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Cake } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { useStore } from '../lib/store';
import {
  getScore,
  getScoreColor,
  getDaysSince,
  getLastMeeting,
  formatDaysAgo,
  isBirthdayToday,
} from '../lib/score';
import { MEETING_TYPE_LABELS } from '../lib/types';
import Modal from '../components/Modal';
import PersonForm from '../components/PersonForm';

const STATUS_COLOR: Record<string, string> = {
  green:  'var(--green)',
  yellow: 'var(--yellow)',
  red:    'var(--red)',
};

function DepthDots({ depth }: { depth: number }) {
  return (
    <div className="flex gap-0.5 items-center">
      {Array.from({ length: 10 }, (_, i) => (
        <div
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: i < depth ? 'var(--fg-2)' : 'var(--border-strong)' }}
        />
      ))}
    </div>
  );
}

export default function PersonDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { groups, persons, meetings, updatePerson, deletePerson, deleteMeeting } = useStore();

  const [showEdit, setShowEdit] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const person = persons.find((p) => p.id === id);
  if (!person) {
    return (
      <div
        className="flex flex-col items-center justify-center h-screen"
        style={{ background: 'var(--bg)' }}
      >
        <p style={{ color: 'var(--fg-3)' }}>Person nicht gefunden</p>
        <button
          onClick={() => navigate('/')}
          className="mt-3 text-[15px]"
          style={{ color: 'var(--accent)' }}
        >
          Zur Startseite
        </button>
      </div>
    );
  }

  const score = getScore(person, meetings);
  const colorKey = getScoreColor(score);
  const statusColor = STATUS_COLOR[colorKey];
  const lastMeeting = getLastMeeting(person, meetings);
  const days = getDaysSince(lastMeeting);
  const birthday = isBirthdayToday(person.birthday);
  const personGroups = groups.filter((g) => person.groupIds.includes(g.id));
  const closeness = person.closeness ?? 5;

  const personMeetings = meetings
    .filter((m) => m.personIds.includes(person.id))
    .sort((a, b) => b.date.localeCompare(a.date));

  function handleDelete() {
    deletePerson(person.id);
    navigate('/');
  }

  return (
    <div className="mb-nav" style={{ background: 'var(--bg)', paddingTop: 'max(env(safe-area-inset-top), 52px)' }}>

      {/* ── Header ── */}
      <div className="px-5 pb-5" style={{ borderBottom: '1px solid var(--border)' }}>
        {/* Nav row */}
        <div className="flex items-center gap-2 mb-5">
          <button
            onClick={() => navigate(-1)}
            className="p-1.5 -ml-1.5 transition-opacity active:opacity-60"
            style={{ color: 'var(--fg-2)' }}
          >
            <ArrowLeft size={22} />
          </button>
          <div className="flex-1" />
          <button
            onClick={() => setShowEdit(true)}
            className="text-[15px] font-medium transition-opacity active:opacity-60"
            style={{ color: 'var(--accent)' }}
          >
            Bearbeiten
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            className="text-[15px] font-medium transition-opacity active:opacity-60"
            style={{ color: 'var(--red)' }}
          >
            <Trash2 size={18} />
          </button>
        </div>

        {/* Name + status */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[28px] font-bold leading-tight truncate" style={{ color: 'var(--fg)' }}>
                {person.name}
              </h1>
              {birthday && <Cake size={18} style={{ color: '#FF375F', flexShrink: 0 }} />}
            </div>
            {personGroups.length > 0 && (
              <p className="text-[14px] mt-0.5" style={{ color: 'var(--fg-2)' }}>
                {personGroups.map((g) => `${g.emoji} ${g.name}`).join(' · ')}
              </p>
            )}
          </div>

          {/* Days */}
          <div className="text-right flex-shrink-0">
            <p className="text-[40px] font-bold leading-none tabular-nums" style={{ color: statusColor }}>
              {days === null ? '–' : days}
            </p>
            <p className="text-[11px] uppercase tracking-widest mt-0.5" style={{ color: 'var(--fg-3)' }}>
              {days === null ? 'nie' : days === 1 ? 'tag' : 'tage'}
            </p>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wide mb-0.5" style={{ color: 'var(--fg-3)' }}>
              Rhythmus
            </p>
            <p className="text-[15px] font-semibold" style={{ color: 'var(--fg)' }}>
              alle {person.rhythmDays} Tage
            </p>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wide mb-0.5" style={{ color: 'var(--fg-3)' }}>
              Nähe
            </p>
            <p className="text-[15px] font-semibold" style={{ color: 'var(--fg)' }}>
              {closeness}/10
            </p>
          </div>

          {person.birthday && (
            <div>
              <p className="text-[11px] uppercase tracking-wide mb-0.5" style={{ color: 'var(--fg-3)' }}>
                Geburtstag
              </p>
              <p className="text-[15px] font-semibold" style={{ color: 'var(--fg)' }}>
                {person.birthday}
              </p>
            </div>
          )}
        </div>

        {person.note && (
          <p className="text-[14px] mt-3 italic" style={{ color: 'var(--fg-2)' }}>
            {person.note}
          </p>
        )}
      </div>

      {/* ── Meeting history ── */}
      <div className="px-5 py-4">
        <p className="text-[12px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--fg-3)' }}>
          Verlauf · {personMeetings.length} Einträge
        </p>

        {personMeetings.length === 0 ? (
          <p className="text-[15px] py-6 text-center" style={{ color: 'var(--fg-3)' }}>
            Noch kein Kontakt eingetragen
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {personMeetings.map((m) => {
              const others = m.personIds
                .filter((pid) => pid !== person.id)
                .map((pid) => persons.find((x) => x.id === pid)?.name)
                .filter(Boolean);

              return (
                <div
                  key={m.id}
                  className="card px-4 py-3 flex items-start gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[15px] font-semibold" style={{ color: 'var(--fg)' }}>
                        {format(parseISO(m.date), 'dd. MMM yyyy', { locale: de })}
                      </span>
                      <span
                        className="text-[12px] font-medium px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--surface-2)', color: 'var(--fg-2)' }}
                      >
                        {MEETING_TYPE_LABELS[m.type]}
                      </span>
                    </div>

                    {m.depth !== undefined && (
                      <div className="flex items-center gap-2 mt-1.5">
                        <DepthDots depth={m.depth} />
                        <span className="text-[12px]" style={{ color: 'var(--fg-3)' }}>
                          Tiefe {m.depth}/10
                        </span>
                      </div>
                    )}

                    {m.activity && (
                      <p className="text-[13px] mt-1" style={{ color: 'var(--fg-2)' }}>
                        {m.activity}
                      </p>
                    )}
                    {others.length > 0 && (
                      <p className="text-[12px] mt-0.5" style={{ color: 'var(--fg-3)' }}>
                        auch: {others.join(', ')}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => deleteMeeting(m.id)}
                    className="flex-shrink-0 p-1 transition-opacity active:opacity-60 mt-0.5"
                    style={{ color: 'var(--fg-3)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit modal */}
      {showEdit && (
        <Modal title="Person bearbeiten" onClose={() => setShowEdit(false)}>
          <PersonForm
            initial={person}
            groups={groups}
            onSave={(data) => { updatePerson(person.id, data); setShowEdit(false); }}
            onCancel={() => setShowEdit(false)}
          />
        </Modal>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <Modal title="Person löschen?" onClose={() => setConfirmDelete(false)}>
          <p className="text-[15px] mb-5" style={{ color: 'var(--fg-2)' }}>
            {person.name} und alle Einträge werden unwiderruflich gelöscht.
          </p>
          <div className="flex gap-3">
            <button onClick={() => setConfirmDelete(false)} className="btn-ghost flex-1">
              Abbrechen
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 btn-primary"
              style={{ background: 'var(--red)', color: '#fff' }}
            >
              Löschen
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
