import { useState } from 'react';
import content from '../../contents.json';

const sections = [
  { id: 'skills', label: 'Skills', title: 'Engineering toolkit', lines: content.skills.map(s => s.category) },
  { id: 'experience', label: 'Experience', title: 'Recent roles', lines: content.experience.slice(0, 3).map(job => job.company + ' · ' + job.role) },
  { id: 'insights', label: 'Insights', title: 'Writing', lines: content.linkedinPosts.slice(0, 2).map(post => post.title) },
  { id: 'faq', label: 'FAQ', title: 'Common questions', lines: content.faqs.slice(0, 2).map(item => item.question) },
];

export default function WorkDisplay() {
  const [selected, select] = useState(0);
  const current = sections[selected];
  return <div className="work-display" hidden>
    <div className="work-window">
      <div className="work-caption">
        <img src="/assets/profile.jpg" alt="" />
        <div>Muhammed Irfan<small>Software engineer · ZERO NEXA</small></div>
        <a href="#contact">Contact ↗</a>
      </div>
      <div className="work-menu" role="group" aria-label="Preview portfolio sections">
        {sections.map((item, index) => <button key={item.id} type="button"
          aria-pressed={index === selected} onClick={() => select(index)}>{item.label}</button>)}
      </div>
      <div className="work-panel" key={current.id} aria-live="polite">
        <h2>{current.title}</h2>
        <ul>{current.lines.map(line => <li key={line}>{line}</li>)}</ul>
        <a href={'#' + current.id}>Explore {current.label} ↓</a>
      </div>
    </div>
  </div>;
}
