export default function EmptyState({ title, message }) {
  return (
    <div className="card mx-auto max-w-md p-6 text-center">
      <h2 className="text-lg">{title}</h2>
      {message && <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{message}</p>}
    </div>
  )
}
