import report from '@/app/lib/2026-Trivia-Report.json';
import TeamMetricsPanel, {
  type TeamMetricsData,
} from '@/app/ui/team-metrics';

const events = report.events;
const rounds = events.flatMap((event) => event.rounds);
const items = rounds.flatMap((round) => round.items);
const questionCount = items.filter((item) => item.question_number !== null).length;

const metrics = [
  { label: 'Events recorded', value: events.length },
  { label: 'Rounds played', value: rounds.length },
  { label: 'Questions tracked', value: questionCount },
];

const chart = { width: 800, height: 360, left: 64, right: 24, top: 24, bottom: 56 };
const chartColors = ['#4f46e5', '#db2777', '#d97706', '#0891b2', '#65a30d'];
const scores = events.flatMap((event) =>
  event.standings.flatMap((standing) =>
    typeof standing.points === 'number' ? [standing.points] : [],
  ),
);
const maxScore = Math.max(100, Math.ceil(Math.max(...scores) / 20) * 20);
const plotWidth = chart.width - chart.left - chart.right;
const plotHeight = chart.height - chart.top - chart.bottom;
const chartX = (index: number) =>
  chart.left + (index * plotWidth) / Math.max(events.length - 1, 1);
const chartY = (score: number) =>
  chart.top + ((maxScore - score) / maxScore) * plotHeight;

const teams = Array.from(
  new Set(
    events.flatMap((event) =>
      event.standings
        .filter((standing) => typeof standing.points === 'number')
        .map((standing) => standing.team_name),
    ),
  ),
);

const chartSeries = teams.map((team, teamIndex) => {
  const points = events.map((event, eventIndex) => {
    const score = event.standings.find(
      (standing) => standing.team_name === team,
    )?.points;

    return typeof score === 'number'
      ? {
          x: chartX(eventIndex),
          y: chartY(score),
          score,
          month: event.month,
        }
      : null;
  });
  const segments: string[] = [];
  let segment: string[] = [];

  points.forEach((point) => {
    if (point) {
      segment.push(`${point.x},${point.y}`);
    } else if (segment.length > 0) {
      segments.push(segment.join(' '));
      segment = [];
    }
  });
  if (segment.length > 0) segments.push(segment.join(' '));

  return {
    team,
    color: chartColors[teamIndex % chartColors.length],
    points,
    segments,
  };
});

const questionMetricsTeam = 'Crossover Episode';
const teamMetrics: TeamMetricsData[] = teams.map((team) => {
  const scoreRows = events.flatMap((event) => {
    const score = event.standings.find(
      (standing) => standing.team_name === team,
    )?.points;

    return typeof score === 'number' ? [{ month: event.month, score }] : [];
  });
  const wins = events.reduce((total, event) => {
    const teamScore = event.standings.find(
      (standing) => standing.team_name === team,
    )?.points;

    if (typeof teamScore !== 'number') return total;

    const eventScores = event.standings.flatMap((standing) =>
      typeof standing.points === 'number' ? [standing.points] : [],
    );
    const highestScore = Math.max(...eventScores);

    return teamScore === highestScore ? total + 1 : total;
  }, 0);
  const bestScoreRow =
    scoreRows.length > 0
      ? scoreRows.reduce((best, row) =>
          row.score > best.score ? row : best,
        )
      : null;
  const totalPoints = scoreRows.reduce((total, row) => total + row.score, 0);
  const questionItems =
    team === questionMetricsTeam
      ? items.filter((item) => item.question_number !== null)
      : [];
  const categories = new Map<
    string,
    { correct: number; attempts: number }
  >();
  const betCounts = new Map<number, number>();
  let questionsScored = 0;
  let questionsRight = 0;
  let highBetsScored = 0;
  let highBetsRight = 0;

  questionItems.forEach((item) => {
    if (typeof item.points_bet === 'number') {
      betCounts.set(item.points_bet, (betCounts.get(item.points_bet) ?? 0) + 1);
    }

    if (typeof item.points_earned !== 'number') return;

    questionsScored += 1;
    const earnedPoints = item.points_earned > 0;
    if (earnedPoints) questionsRight += 1;

    if (typeof item.category === 'string') {
      const category = categories.get(item.category) ?? {
        correct: 0,
        attempts: 0,
      };
      category.attempts += 1;
      if (earnedPoints) category.correct += 1;
      categories.set(item.category, category);
    }

    if (typeof item.points_bet === 'number' && item.points_bet >= 6) {
      highBetsScored += 1;
      if (earnedPoints) highBetsRight += 1;
    }
  });

  const bestCategory =
    Array.from(categories, ([name, counts]) => ({ name, ...counts })).sort(
      (a, b) =>
        b.correct - a.correct ||
        b.attempts - a.attempts ||
        a.name.localeCompare(b.name),
    )[0] ?? null;

  return {
    teamName: team,
    eventsPlayed: scoreRows.length,
    wins,
    totalPoints,
    averageScore:
      scoreRows.length > 0 ? totalPoints / scoreRows.length : 0,
    bestScore: bestScoreRow?.score ?? null,
    bestMonth: bestScoreRow?.month ?? null,
    bestCategory,
    questionsScored,
    questionsRight,
    highBetsScored,
    highBetsRight,
    hasQuestionMetrics: team === questionMetricsTeam,
  };
});

export default function Page() {
  return (
    <main className="min-h-screen bg-gray-900 px-6 py-10 text-slate-100 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {report.year} Trivia Report
          </h1>
        </header>

        <section
          aria-label="Yearly summary"
          className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {metrics.map((metric) => (
            <article
              key={metric.label}
              className="glass-panel rounded-xl p-5 text-slate-100"
            >
              <p className="text-sm font-medium">{metric.label}</p>
              <p className="mt-2 text-3xl font-bold">{metric.value}</p>
            </article>
          ))}
        </section>

        <section aria-labelledby="score-trend-heading" className="mb-10">
          <div className="mb-4">
            <h2 id="score-trend-heading" className="text-xl font-bold">
              Team scores month over month
            </h2>
          </div>
          <div className="glass-panel rounded-xl p-4 text-slate-100 sm:p-6">
            <svg
              aria-labelledby="score-chart-title score-chart-description"
              className="h-auto w-full"
              role="img"
              viewBox={`0 0 ${chart.width} ${chart.height}`}
            >
              <title id="score-chart-title">
                Team trivia scores by month in {report.year}
              </title>

              {Array.from({ length: maxScore / 20 + 1 }, (_, index) => {
                const score = index * 20;
                const y = chartY(score);

                return (
                  <g key={score}>
                    <line
                      x1={chart.left}
                      x2={chart.width - chart.right}
                      y1={y}
                      y2={y}
                      stroke="rgba(255, 255, 255, 0.16)"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={chart.left - 12}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-300 text-xs"
                    >
                      {score}
                    </text>
                  </g>
                );
              })}

              {events.map((event, index) => (
                <text
                  key={event.month}
                  x={chartX(index)}
                  y={chart.height - chart.bottom + 24}
                  textAnchor="middle"
                  className="fill-slate-300 text-xs"
                >
                  <title>{event.month}</title>
                  {event.month.slice(0, 3)}
                </text>
              ))}

              {chartSeries.map((series) => (
                <g key={series.team}>
                  {series.segments.map((segment, index) => (
                    <polyline
                      key={`${series.team}-${index}`}
                      fill="none"
                      points={segment}
                      stroke={series.color}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                    />
                  ))}
                  {series.points.map(
                    (point) =>
                      point && (
                        <circle
                          key={`${series.team}-${point.month}`}
                          cx={point.x}
                          cy={point.y}
                          r="4"
                          fill={series.color}
                        >
                          <title>
                            {series.team}: {point.score} points in {point.month}
                          </title>
                        </circle>
                      ),
                  )}
                </g>
              ))}
            </svg>

            <ul
              aria-label="Chart legend"
              className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-200"
            >
              {chartSeries.map((series) => (
                <li key={series.team} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: series.color }}
                  />
                  {series.team}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <TeamMetricsPanel
          teams={teamMetrics}
          questionMetricsTeam={questionMetricsTeam}
        />

        <section aria-labelledby="events-heading">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 id="events-heading" className="text-xl font-bold">
                Team Standings
              </h2>
            </div>
            <span className="text-sm text-slate-300">{events.length} events</span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const highestScore = Math.max(
                ...event.standings.flatMap((standing) =>
                  typeof standing.points === 'number' ? [standing.points] : [],
                ),
              );
              const standings = event.standings.filter(
                (standing) => standing.points !== null && standing.points !== undefined,
              );

              return (
                <article
                  key={event.month}
                  className="glass-panel overflow-hidden rounded-xl text-slate-100"
                >
                  <div className="border-b border-white/10 px-5 py-4">
                    <h3 className="font-semibold">{event.month}</h3>
                  </div>
                  <ul className="px-5">
                    {standings.map((standing, index) => {
                      const isWinner =
                        typeof standing.points === 'number' &&
                        standing.points === highestScore;

                      return (
                        <li
                          key={standing.team_name}
                          className={index > 0 ? 'border-t border-white/20' : ''}
                        >
                          <div
                            className={`flex items-center justify-between gap-4 px-3 py-3 text-sm ${
                              isWinner
                                ? 'my-1 rounded-lg bg-yellow-300/20 ring-1 ring-inset ring-yellow-200/50'
                                : ''
                            }`}
                          >
                            <span
                              className={`flex items-center gap-2 ${
                                isWinner
                                  ? 'font-semibold text-yellow-100'
                                  : 'text-slate-200'
                              }`}
                            >
                              {standing.team_name}
                              {isWinner && (
                                <span className="rounded-full bg-yellow-200/20 px-2 py-0.5 text-xs font-medium text-yellow-100">
                                  Winner
                                </span>
                              )}
                            </span>
                            <span
                              className={`font-semibold tabular-nums ${
                                isWinner ? 'text-yellow-100' : ''
                              }`}
                            >
                              {standing.points}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
