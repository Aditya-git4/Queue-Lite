import { getStatusBadgeClass, getStatusLabel } from '../utils/formatters.js';

/**
 * Unit 1 Demonstration: Functional component with props & dynamic className rendering.
 * Conveys ticket status with both accessible text and semantic styling.
 */
export default function StatusBadge({ status }) {
  const badgeClass = getStatusBadgeClass(status);
  const label = getStatusLabel(status);

  return <span className={badgeClass}>{label}</span>;
}
