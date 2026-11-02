import { Link } from 'react-router'

interface ComingSoonPageProps {
  title: string
}

/** Раздел из шапки, который ещё не нарисован в макете */
export function ComingSoonPage({ title }: ComingSoonPageProps) {
  return (
    <main className="mx-auto flex max-w-[640px] flex-col items-start gap-4 px-4 pt-[140px] pb-20">
      <h1 className="text-[32px] leading-10 font-bold text-ink">{title}</h1>
      <p className="text-[18px] leading-7 text-ink-soft">
        Раздел появится, когда дизайнер закончит макет. Пока всё готово на главной.
      </p>
      <Link
        to="/"
        className="mt-2 rounded-full bg-accent px-6 text-[16px] leading-10 font-bold text-white hover:bg-forest"
      >
        К подбору куратора
      </Link>
    </main>
  )
}
