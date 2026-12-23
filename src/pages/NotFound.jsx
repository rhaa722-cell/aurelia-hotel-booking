import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="text-center">
      <h1 className="text-3xl">Page not found</h1>
      <p className="mt-2 text-stone-600 dark:text-stone-400">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6">
        Back to rooms
      </Link>
    </section>
  )
}
