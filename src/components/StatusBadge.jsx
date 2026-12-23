const styles = {
  Available: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200',
  Booked: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200',
  Occupied: 'bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-200',
  Cleaning: 'bg-sky-100 text-sky-900 dark:bg-sky-900/40 dark:text-sky-200',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        styles[status] || styles.Available
      }`}
    >
      {status}
    </span>
  )
}
