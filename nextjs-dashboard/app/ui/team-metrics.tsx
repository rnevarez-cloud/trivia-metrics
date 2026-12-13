export type TeamMetricsData = {
  teamName: string;
  eventsPlayed: number;
  wins: number;
  totalPoints: number;
  averageScore: number;
  bestScore: number | null;
  bestMonth: string | null;
  bestCategory: {
    name: string;
    correct: number;
    attempts: number;
  } | null;
  questionsScored: number;
  questionsRight: number;
  highBetsScored: number;
  highBetsRight: number;
  hasQuestionMetrics: boolean;
};

type Props = {
  teams: TeamMetricsData[];
  questionMetricsTeam: string;
};

function percentage(correct: number, total: number) {
  return total === 0 ? '—' : `${Math.round((correct / total) * 100)}%`;
}

export default function TeamMetricsPanel({
  teams,
  questionMetricsTeam,
}: Props) {
  const questionTeamMetrics = teams.find(
    (team) => team.teamName === questionMetricsTeam,
  );
  const mostWins = Math.max(0, ...teams.map((team) => team.wins));

  return (
    <section aria-labelledby="team-metrics-heading" className="mb-10">
      <div className="mb-4">
        <h2 id="team-metrics-heading" className="text-xl font-bold">
          Team metrics
        </h2>
      </div>

      <div className="glass-panel rounded-xl p-5 text-slate-100 sm:p-6">
        {teams.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] text-sm">
              <thead className="border-b border-white/15 text-left text-slate-300">
                <tr>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Team
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Events scored
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Wins
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Total points earned
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Average score
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Best score
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {teams.map((team) => (
                  <tr
                    key={team.teamName}
                    className={`transition-colors ${
                      mostWins > 0 && team.wins === mostWins
                        ? 'bg-yellow-300/15'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <th
                      scope="row"
                      className="px-3 py-3 text-left font-semibold text-slate-100"
                    >
                      <span className="flex items-center justify-between gap-3">
                        {team.teamName}
                        {mostWins > 0 && team.wins === mostWins && (
                          <span className="rounded-full bg-yellow-200/20 px-2 py-0.5 text-xs font-medium text-yellow-100">
                            Most wins
                          </span>
                        )}
                      </span>
                    </th>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-200">
                      {team.eventsPlayed}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-200">
                      {team.wins}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-200">
                      {team.totalPoints.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-200">
                      {team.averageScore.toFixed(1)}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-200">
                      {team.bestScore === null
                        ? '—'
                        : `${team.bestScore} (${team.bestMonth})`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-300">
            No team standings are available in this report.
          </p>
        )}

        <div className="mt-6 border-t border-white/15 pt-5">
          {questionTeamMetrics?.hasQuestionMetrics ? (
            <>
              <h3 className="mb-4 text-lg font-bold">{questionMetricsTeam}</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <article className="glass-tile glass-tile-indigo rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-indigo-100">
                    Best category
                  </h3>
                  {questionTeamMetrics.bestCategory ? (
                    <>
                      <p className="mt-2 text-xl font-bold text-white">
                        {questionTeamMetrics.bestCategory.name}
                      </p>
                      <p className="mt-1 text-sm text-indigo-100">
                        {questionTeamMetrics.bestCategory.correct} right out of{' '}
                        {questionTeamMetrics.bestCategory.attempts} scored questions
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-indigo-100">
                      No scored category results are available.
                    </p>
                  )}
                </article>

                <article className="glass-tile glass-tile-emerald rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-emerald-100">
                    Scored answer rate
                  </h3>
                  <p className="mt-2 text-xl font-bold text-white">
                    {percentage(
                      questionTeamMetrics.questionsRight,
                      questionTeamMetrics.questionsScored,
                    )}
                  </p>
                  <p className="mt-1 text-sm text-emerald-100">
                    {questionTeamMetrics.questionsRight} answers earned points
                    out of {questionTeamMetrics.questionsScored} scored
                    questions
                  </p>
                </article>

                <article className="glass-tile glass-tile-amber rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-amber-100">
                    High-stakes bets
                  </h3>
                  <p className="mt-2 text-xl font-bold text-white">
                    {percentage(
                      questionTeamMetrics.highBetsRight,
                      questionTeamMetrics.highBetsScored,
                    )}
                  </p>
                  <p className="mt-1 text-sm text-amber-100">
                    {questionTeamMetrics.highBetsRight} of{' '}
                    {questionTeamMetrics.highBetsScored} scored bets of 6+ points
                    earned points
                  </p>
                </article>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-300">
              Question-level guesses and bets are not recorded for any team
              except {questionMetricsTeam}.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
