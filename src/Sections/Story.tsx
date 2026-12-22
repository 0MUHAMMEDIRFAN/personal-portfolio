import WorkDisplay from './WorkDisplay';
import { useEffect, useRef, useState } from 'react';
import contents from '../../contents.json';
import Banner from './Banner';
import './story.css';

const chapters = [
  ['Software engineer', 'Muhammed Irfan', 'I build ERPNext systems, web apps and mobile tools. Founder of ZERO NEXA.'],
  ['01 / Interface', 'The front end', 'I design the screens people work in every day, from React dashboards to React Native apps.'],
  ['02 / Logic', 'Inside the stack', 'I build custom Frappe workflows that connect purchasing, sales and invoicing in ERPNext.'],
  ['03 / Connections', 'Live signals', 'I connect business systems to WhatsApp through the Cloud API, bringing updates into the conversation.'],
  ['04 / Practice', 'Built together', 'I contribute to the open-source Frappe framework and review code and architecture.'],
  ['05 / Code', 'At the keyboard', 'From a few lines of React to the portfolio you’re exploring. Scroll into the screen or choose a section.'],
];

export default function Story() {
  const root = useRef<HTMLElement>(null);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let dispose: (() => void) | undefined;
    let active = true;
    const stop = () => {
      active = false;
      dispose?.();
      dispose = undefined;
      setFallback(true);
    };
    if (motion.matches) { stop(); return; }
    motion.addEventListener('change', stop);
    import('../lib/processor').then(({ mount }) => {
      if (active && root.current) dispose = mount(root.current, stop);
    }).catch(stop);
    return () => {
      active = false;
      motion.removeEventListener('change', stop);
      dispose?.();
    };
  }, []);
  if (fallback) return <Banner />;
  return <>
    <section id="home" ref={root} className="story">
      <span id="workspace" aria-hidden="true" />
      <div className="story-view">
        <canvas aria-hidden="true" />
        {chapters.map(([label, title, copy], index) => (
          <div className="story-copy" key={label}>
            <small>{label}</small>
            {index ? <h2>{title}</h2> : <h1>Muhammed <br/>Irfan</h1>}
            <p>{copy}</p>
          </div>
        ))}
        <WorkDisplay />
        <div className="story-nav">
          <a href="#workspace">Open portfolio ↓</a>
          <i aria-hidden="true"><b /></i>
          <a href="#skills">Explore skills ↘</a>
          <a href="#experience">Experience ↘</a>
        </div>
      </div>
    </section>
    <div className="story-stats grid grid-cols-2 lg:grid-cols-4 gap-6 mx-auto max-w-6xl px-6 py-16">
      {contents.stats.map(stat => <div key={stat.label}>
        <strong className="text-tertiary text-2xl">{stat.value}</strong>
        <p>{stat.label}</p>
      </div>)}
    </div>
  </>;
}
