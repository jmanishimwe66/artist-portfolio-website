import { useState } from 'react';

export default function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="accordion accordion-flush faq">
      {items.map((it, i) => (
        <div className="accordion-item" key={it.q}>
          <h3 className="accordion-header">
            <button className={'accordion-button' + (open === i ? '' : ' collapsed')} type="button"
              aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{it.q}</button>
          </h3>
          <div className={'accordion-collapse collapse' + (open === i ? ' show' : '')}>
            <div className="accordion-body">{it.a}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
