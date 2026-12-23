export default function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="card mx-auto max-w-md p-6 text-center">
      <h2 className="text-lg">Something went wrong</h2>
      <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
        {message || 'We could not load this right now.'}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary mt-4">
          Try again
        </button>
      )}
    </div>
  )
}
