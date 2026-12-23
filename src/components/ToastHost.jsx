import { useToastStore } from '../store/toastStore'

export default function ToastHost() {
  const toasts = useToastStore((s) => s.toasts)

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`rounded-md px-4 py-3 text-sm shadow-lg ${
            t.type === 'error' ? 'bg-red-700 text-white' : 'bg-brand text-white'
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  )
}
