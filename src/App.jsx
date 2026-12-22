import { useEffect, useState } from 'react'
import './App.css'

const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')

export default function App() {
  const [site, setSite] = useState(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState('')
  const [submittedText, setSubmittedText] = useState('')
  const [textSending, setTextSending] = useState(false)
  const [textNotice, setTextNotice] = useState('')
  const [textNoticeIsError, setTextNoticeIsError] = useState(false)

  useEffect(() => {
    fetch(`${API}/content/`)
      .then((response) => {
        if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`)
        return response.json()
      })
      .then(setSite)
      .catch(() => setError('Не удалось загрузить контент. Проверьте, запущен ли Backend.'))
  }, [])

  function changeForm(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function sendForm(event) {
    event.preventDefault()
    setSending(true)
    setNotice('')
    try {
      const response = await fetch(`${API}/contact/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const result = await response.json()
      if (!response.ok) throw new Error('Проверьте заполненные поля и попробуйте ещё раз.')
      setForm({ name: '', email: '', message: '' })
      setNotice(result.detail || site.contact.form.success)
    } catch (err) {
      setNotice(err.message || 'Не удалось отправить заявку.')
    } finally {
      setSending(false)
    }
  }

  async function sendText(event) {
    event.preventDefault()
    setTextSending(true)
    setTextNotice('')
    setTextNoticeIsError(false)

    try {
      const response = await fetch(`${API}/text/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: submittedText }),
      })
      const result = await response.json()
      if (!response.ok) {
        const validationError = Object.values(result).flat().find((value) => typeof value === 'string')
        throw new Error(validationError || 'Не удалось сохранить текст. Попробуйте ещё раз.')
      }

      setSubmittedText('')
      setTextNotice(result.detail || 'Текст сохранён в JSON-файл.')
    } catch (err) {
      setTextNotice(err.message || 'Не удалось отправить текст.')
      setTextNoticeIsError(true)
    } finally {
      setTextSending(false)
    }
  }

  if (error) return <main className="state">{error}</main>
  if (!site) return <main className="state">Загружаем страницу…</main>

  return (
    <div className="page" id="top">
      <header className="header wrap">
        <a className="logo" href="#top">{site.brand}<i /></a>
        <nav>{site.nav.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
        <a className="header-cta" href="#contact">Начать проект ↗</a>
      </header>

      <main>
        <section className="hero wrap">
          <div className="hero-copy">
            <p className="eyebrow">{site.hero.eyebrow}</p>
            <h1>{site.hero.title}</h1>
            <p className="lead">{site.hero.description}</p>
            <a className="button" href="#contact">{site.hero.button} <span>↗</span></a>
            <p className="hero-note">{site.hero.note}</p>
          </div>
          <div className="hero-art">
            <span className="art-label">FORMA / STUDIO</span>
            <div className="art-shape">f.</div>
            <div className="art-caption"><strong>{site.hero.visual_title}</strong><span>{site.hero.visual_text}</span></div>
          </div>
        </section>

        <section className="about wrap" id="about">
          <p className="eyebrow">{site.about.eyebrow}</p>
          <div><h2>{site.about.title}</h2><p>{site.about.description}</p>
            <ul>{site.about.points.map((point) => <li key={point}>{point}</li>)}</ul>
          </div>
        </section>

        <section className="services wrap" id="services">
          <p className="eyebrow">{site.services.eyebrow}</p>
          <h2>{site.services.title}</h2>
          <div className="service-grid">
            {site.services.items.map((item) => <article className="service" key={item.number}>
              <span>{item.number}</span><h3>{item.title}</h3><p>{item.description}</p>
            </article>)}
          </div>
        </section>

        <section className="text-storage" id="text-storage">
          <div className="text-storage-inner wrap">
            <div>
              <p className="eyebrow">ПЕРЕДАЧА ДАННЫХ</p>
              <h2>Отправьте текст на сервер.</h2>
              <p>Введите любой текст. После отправки сервер добавит его в JSON-файл вместе с датой создания.</p>
            </div>
            <form className="text-form" onSubmit={sendText}>
              <label className="text-form-label" htmlFor="submitted-text">Ваш текст</label>
              <textarea
                id="submitted-text"
                name="submittedText"
                value={submittedText}
                onChange={(event) => setSubmittedText(event.target.value)}
                placeholder="Введите текст для сохранения..."
                maxLength={10000}
                rows={5}
                required
              />
              <div className="text-form-footer">
                <span className="text-counter">{submittedText.length}/10000</span>
                <button className="button" type="submit" disabled={textSending || !submittedText.trim()}>
                  {textSending ? 'Отправляем…' : 'Отправить текст'} <span>↗</span>
                </button>
              </div>
              {textNotice && (
                <p className={`text-notice${textNoticeIsError ? ' text-notice-error' : ''}`} role="status">
                  {textNotice}
                </p>
              )}
            </form>
          </div>
        </section>

        <section className="contact" id="contact"><div className="contact-inner wrap">
          <div><p className="eyebrow">{site.contact.eyebrow}</p><h2>{site.contact.title}</h2><p>{site.contact.description}</p>
            <a className="email" href={`mailto:${site.contact.email}`}>{site.contact.email} ↗</a>
          </div>
          <form onSubmit={sendForm}>
            <input name="name" placeholder={site.contact.form.name} value={form.name} onChange={changeForm} required minLength="2" />
            <input name="email" type="email" placeholder={site.contact.form.email} value={form.email} onChange={changeForm} required />
            <textarea name="message" placeholder={site.contact.form.message} value={form.message} onChange={changeForm} rows="3" required minLength="10" />
            <button className="button" disabled={sending}>{sending ? 'Отправляем…' : site.contact.form.button} <span>↗</span></button>
            {notice && <p className="notice" role="status">{notice}</p>}
          </form>
        </div></section>
      </main>

      <footer className="footer wrap"><a className="logo" href="#top">{site.brand}<i /></a><span>{site.footer}</span><a href="#top">Наверх ↑</a></footer>
    </div>
  )
}
