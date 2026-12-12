interface Props {
  kicker: string;
  title: string;
  desc?: string;
  id?: string;
}

export default function SectionHead({ kicker, title, desc, id }: Props) {
  return (
    <div id={id} className="mb-9 scroll-mt-28 text-center">
      <p className="mb-3 flex items-center justify-center gap-3 text-xs font-bold tracking-wide text-gold-600">
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold-500/60" />
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <path d="M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z" />
        </svg>
        {kicker}
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <path d="M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z" />
        </svg>
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold-500/60" />
      </p>
      <h2 className="font-display text-3xl leading-snug text-ivory-50 sm:text-4xl">{title}</h2>
      {desc && <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-sage-400">{desc}</p>}
    </div>
  );
}
