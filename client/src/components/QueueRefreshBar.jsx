import { memo } from 'react';
import { formatTimeOnly } from '../utils/formatters.js';

/**
 * Unit 2 Demonstration: Child component receiving a useCallback-memoized refresh handler.
 */
const QueueRefreshBar = memo(function QueueRefreshBar({
  title,
  subtitle,
  lastUpdated,
  onRefresh,
  isRefreshing,
}) {
  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <h1 className="h4 fw-bold mb-1">{title}</h1>
        <p className="text-secondary mb-0 small">
          {subtitle}
          {lastUpdated ? ` · Last updated ${formatTimeOnly(lastUpdated)}` : ''}
        </p>
      </div>

      <button
        type="button"
        className="btn btn-outline-primary btn-sm px-3 py-2 text-nowrap"
        onClick={onRefresh}
        disabled={isRefreshing}
      >
        {isRefreshing ? 'Refreshing...' : 'Refresh Queue'}
      </button>
    </div>
  );
});

export default QueueRefreshBar;
