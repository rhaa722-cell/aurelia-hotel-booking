export default function Placeholder({ title, children }) {
  return (
    <section>
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-3 max-w-prose text-stone-600 dark:text-stone-400">{children}</p>
    </section>
  )
}
