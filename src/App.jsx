import { useState } from 'react'
import './App.css'
import { types, parts, criteria, tasks, budgets } from './data.js'

const money = (n) => '₽'.repeat(n) + '·'.repeat(4 - n)

function Bar({ value }) {
  return (
    <span className="bar" aria-label={`${value} из 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i <= value ? 'on' : ''} />
      ))}
    </span>
  )
}

function Types() {
  const [open, setOpen] = useState(null)
  return (
    <section id="types">
      <h2>Какие бывают компьютеры</h2>
      <p className="lead">Нажми на карточку, чтобы узнать плюсы и минусы.</p>
      <div className="grid">
        {types.map((t) => {
          const isOpen = open === t.id
          return (
            <article
              key={t.id}
              className={'card' + (isOpen ? ' open' : '')}
              onClick={() => setOpen(isOpen ? null : t.id)}
            >
              <div className="card-head">
                <span className="icon">{t.icon}</span>
                <div>
                  <h3>{t.name}</h3>
                  <span className="price" title="Уровень цены">{money(t.price)}</span>
                </div>
              </div>
              <p>{t.short}</p>
              {isOpen && (
                <div className="details">
                  <p>{t.about}</p>
                  <div className="pc">
                    <ul className="pros">{t.pros.map((p) => <li key={p}>{p}</li>)}</ul>
                    <ul className="cons">{t.cons.map((p) => <li key={p}>{p}</li>)}</ul>
                  </div>
                  <p className="for"><b>Кому подходит:</b> {t.for}</p>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

function Compare() {
  const [picked, setPicked] = useState(['desktop', 'laptop'])
  const toggle = (id) =>
    setPicked((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? [...p.slice(1), id] : [...p, id],
    )
  const chosen = types.filter((t) => picked.includes(t.id))
  return (
    <section id="compare">
      <h2>Сравнение</h2>
      <p className="lead">Выбери до трёх вариантов.</p>
      <div className="chips">
        {types.map((t) => (
          <button
            key={t.id}
            className={'chip' + (picked.includes(t.id) ? ' active' : '')}
            onClick={() => toggle(t.id)}
          >
            {t.icon} {t.name}
          </button>
        ))}
      </div>
      {chosen.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th />
                {chosen.map((t) => <th key={t.id}>{t.icon} {t.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {criteria.map((c) => {
                const best = Math.max(...chosen.map((t) => t.ratings[c.key]))
                return (
                  <tr key={c.key}>
                    <td>{c.label}</td>
                    {chosen.map((t) => (
                      <td key={t.id} className={chosen.length > 1 && t.ratings[c.key] === best ? 'best' : ''}>
                        <Bar value={t.ratings[c.key]} />
                      </td>
                    ))}
                  </tr>
                )
              })}
              <tr>
                <td>Цена</td>
                {chosen.map((t) => <td key={t.id} className="price">{money(t.price)}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function Parts() {
  const [active, setActive] = useState(parts[0].id)
  const p = parts.find((x) => x.id === active)
  return (
    <section id="parts">
      <h2>Из чего состоит компьютер</h2>
      <p className="lead">Что значат цифры в характеристиках.</p>
      <div className="parts">
        <nav className="part-list">
          {parts.map((x) => (
            <button key={x.id} className={x.id === active ? 'active' : ''} onClick={() => setActive(x.id)}>
              <span>{x.icon}</span> {x.name}
            </button>
          ))}
        </nav>
        <div className="part-body" key={p.id}>
          <h3>{p.icon} {p.name}</h3>
          <p>{p.what}</p>
          <dl>
            {p.numbers.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="tip">💡 {p.tip}</p>
        </div>
      </div>
    </section>
  )
}

function recommend(task, budget, mobile) {
  const pick = (id) => types.find((t) => t.id === id)
  if (task === 'video') return mobile ? pick('gaming-laptop') : budget === 3 ? pick('workstation') : pick('desktop')
  if (task === 'games') return mobile ? pick('gaming-laptop') : pick('desktop')
  if (mobile) return budget === 1 ? pick('laptop') : pick('ultrabook')
  if (task === 'code') return budget === 1 ? pick('mini') : pick('desktop')
  if (task === 'media' || task === 'study') return budget === 3 ? pick('aio') : pick('mini')
  return pick('laptop')
}

const specs = {
  study: 'Процессор 4–6 ядер, 8–16 ГБ памяти, SSD 256–512 ГБ, встроенная графика.',
  code: 'Процессор 6–8 ядер, 16–32 ГБ памяти, SSD 512 ГБ и больше, хороший экран.',
  games: 'Процессор 6–8 ядер, 16–32 ГБ памяти, видеокарта с 8–12 ГБ, SSD 1 ТБ, экран 144 Гц.',
  video: 'Процессор 8–16 ядер, 32–64 ГБ памяти, видеокарта с 12 ГБ и больше, SSD 1–2 ТБ.',
  media: 'Любой современный процессор, 8 ГБ памяти, SSD 256 ГБ, хороший экран и звук.',
}

function Picker() {
  const [task, setTask] = useState('study')
  const [budget, setBudget] = useState(2)
  const [mobile, setMobile] = useState(false)
  const r = recommend(task, budget, mobile)
  return (
    <section id="picker">
      <h2>Подбор за 10 секунд</h2>
      <div className="picker">
        <div className="q">
          <h4>Для чего нужен?</h4>
          <div className="chips">
            {tasks.map((t) => (
              <button key={t.id} className={'chip' + (task === t.id ? ' active' : '')} onClick={() => setTask(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
          <h4>Бюджет</h4>
          <div className="chips">
            {budgets.map((b) => (
              <button key={b.id} className={'chip' + (budget === b.id ? ' active' : '')} onClick={() => setBudget(b.id)}>
                {b.label}
              </button>
            ))}
          </div>
          <h4>Нужно носить с собой?</h4>
          <div className="chips">
            <button className={'chip' + (mobile ? ' active' : '')} onClick={() => setMobile(true)}>Да</button>
            <button className={'chip' + (!mobile ? ' active' : '')} onClick={() => setMobile(false)}>Нет, стоит дома</button>
          </div>
        </div>
        <div className="answer">
          <span className="big-icon">{r.icon}</span>
          <h3>{r.name}</h3>
          <p>{r.short}</p>
          <p className="spec"><b>Ориентир по железу:</b> {specs[task]}</p>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <header>
        <div className="logo">⚙️ ПК-гид</div>
        <nav>
          <a href="#types">Типы</a>
          <a href="#compare">Сравнение</a>
          <a href="#parts">Детали</a>
          <a href="#picker">Подбор</a>
        </nav>
      </header>
      <main>
        <section className="hero">
          <h1>Чем компьютеры отличаются друг от друга</h1>
          <p>Простой гид: какие бывают компьютеры, из чего они состоят и какой подойдёт именно тебе.</p>
          <a className="cta" href="#picker">Подобрать компьютер →</a>
        </section>
        <Types />
        <Compare />
        <Parts />
        <Picker />
      </main>
      <footer>ПК-гид · сделано на React · оценки примерные и нужны для сравнения, а не как точные цифры</footer>
    </>
  )
}
