import { useState } from 'react';
import { subDays, parseISO, isAfter } from 'date-fns';
import { useStore } from '../lib/store';
import { getScore, getScoreColor } from '../lib/score';

type Range = 30 | 90;

export default function Balance() {
  const { groups, persons, meetings } = useStore();
  const [range, setRange] = useState<Range>(30);

  const cutoff = subDays(new Date(), range);

  function getMeetingsInRange(groupId: string) {
    return meetings.filter((m) => {
      const inRange = isAfter(parseISO(m.date), cutoff);
      if (!inRange) return false;
      return m.personIds.some((pid) => {
        const p = persons.find((x) => x.id === pid);
        return p?.groupIds.includes(groupId);
      });
    });
  }

  function getGroupStats(groupId: string) {
    const groupPersons = persons.filter((p) => p.groupIds.includes(groupId));
    const totalMeetings = getMeetingsInRange(groupId).length;
    const overdue = groupPersons.filter((p) => {
      const score = getScore(p, meetings);
      return getScoreColor(score) === 'red';
    }).length;
    return { count: groupPersons.length, totalMeetings, overdue };
  }

  const maxMeetings = Math.max(
    1,
    ...groups.map((g) => getMeetingsInRange(g.id).length)
  );

  return (
    <div className="pb-nav">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-12 pb-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Gruppen-Balance</h1>
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            {([30, 90] as Range[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  range === r ? 'bg-indigo-600 text-white' : 'text-gray-600 bg-white'
                }`}
              >
                {r}T
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 flex flex-col gap-3">
        {groups.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">Keine Gruppen vorhanden</p>
        ) : (
          groups.map((g) => {
            const { count, totalMeetings, overdue } = getGroupStats(g.id);
            const barWidth = (totalMeetings / maxMeetings) * 100;
            const overduePercent = count > 0 ? Math.round((overdue / count) * 100) : 0;

            return (
              <div key={g.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{g.emoji}</span>
                    <span className="font-semibold text-gray-900">{g.name}</span>
                    <span className="text-xs text-gray-400">{count} Personen</span>
                  </div>
                  <span className="text-sm font-bold text-gray-700">
                    {totalMeetings} Kontakte
                  </span>
                </div>

                {/* Bar */}
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${barWidth}%`, backgroundColor: g.color }}
                  />
                </div>

                {/* Overdue indicator */}
                <div className="flex items-center gap-1.5">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      overduePercent === 0
                        ? 'bg-green-500'
                        : overduePercent < 50
                        ? 'bg-amber-400'
                        : 'bg-red-500'
                    }`}
                  />
                  <span className="text-xs text-gray-500">
                    {overdue}/{count} ueberfaellig ({overduePercent}%)
                  </span>
                </div>
              </div>
            );
          })
        )}

        {/* Summary */}
        {persons.length > 0 && (
          <div className="bg-indigo-50 rounded-xl border border-indigo-100 p-4 mt-1">
            <p className="text-sm font-semibold text-indigo-800 mb-1">Gesamt</p>
            <div className="flex gap-4 text-sm text-indigo-700">
              <span>
                {meetings.filter((m) => isAfter(parseISO(m.date), cutoff)).length} Kontakte in {range} Tagen
              </span>
              <span>
                {persons.filter((p) => getScoreColor(getScore(p, meetings)) === 'red').length}/{persons.length} ueberfaellig
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
