export default function SectionHead({ eyebrow, title, children, center = true }) {
  return (
    <div className={'section-head' + (center ? ' text-center' : '')}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {children && <p className="lead-sm">{children}</p>}
    </div>
  );
}
