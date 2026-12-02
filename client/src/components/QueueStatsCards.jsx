/**
 * Reusable stat card grid using Bootstrap 5 grid and tabular numerals.
 */
export default function QueueStatsCards({ stats }) {
  return (
    <div className="row g-3">
      {stats.map((stat) => (
        <div key={stat.label} className="col-6 col-xl-3">
          <div className="ql-stat-card">
            <div className="ql-stat-label">{stat.label}</div>
            <div className={`ql-stat-value ${stat.mono ? 'ql-mono' : 'ql-num'}`}>
              {stat.value}
            </div>
            {stat.helper && (
              <div className="text-secondary mt-1" style={{ fontSize: '0.78rem' }}>
                {stat.helper}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
