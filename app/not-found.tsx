const copy = {
  title: '404: This page could not be found.',
  heading: '404',
  message: 'This page could not be found.',
}

/** Provides an English fallback for unknown routes. */
export default function NotFound() {
  return (
    <div lang="en" className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 pt-32 pb-20 sm:px-6 lg:px-8">
      <title>{copy.title}</title>
      <div>
        <h1 className="font-display text-4xl font-bold">{copy.heading}</h1>
        <p className="mt-4 text-lg">{copy.message}</p>
      </div>
    </div>
  )
}
