import { useEffect, useState, type FormEvent, type PointerEvent } from 'react'
import './App.css'
import AdminPanel from './AdminPanel'
import { DEFAULT_CONTENT, type PortfolioContent, type Project } from './data/portfolio'
import { fetchPublishedContent } from './lib/supabase'

const currentYear = new Date().getFullYear()

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Could not load the latest portfolio content.'
}

function formSubmitMessage(payload: unknown): string | undefined {
  if (typeof payload !== 'object' || payload === null || !('message' in payload)) return undefined
  return typeof payload.message === 'string' ? payload.message : undefined
}

function isFormSubmitSuccess(payload: unknown): boolean {
  return typeof payload === 'object'
    && payload !== null
    && 'success' in payload
    && (payload.success === true || payload.success === 'true')
}

function ScreenArt({ kind }: { kind: string }) {
  if (kind === 'signal') {
    return (
      <div className="screen-art signal-art" aria-hidden="true">
        <div className="art-top"><i /><i /><i /><span>NOTIFLOWGENCY / CAMPAIGNS</span></div>
        <div className="art-layout">
          <div className="art-rail"><b /><b /><b /><b /></div>
          <div className="art-copy">
            <small>SEO CONTENT WORKSPACE</small><strong>Find topics.<br />Draft posts.</strong>
            <div className="art-lines"><i /><i /><i /></div>
            <span className="art-chip">SEARCH&nbsp; / &nbsp;DRAFT&nbsp; / &nbsp;PUBLISH</span>
          </div>
        </div>
      </div>
    )
  }
  if (kind === 'timeless') {
    return (
      <div className="screen-art timeless-art" aria-hidden="true">
        <div className="art-top"><i /><i /><i /><span>TIMELESS / PRODUCT CATALOG</span></div>
        <div className="store-layout">
          <strong>TIMELESS</strong>
          <div className="product-row"><i className="product product-one" /><i className="product product-two" /><i className="product product-three" /></div>
          <span>PRODUCTS&nbsp; / &nbsp;01—03</span>
        </div>
      </div>
    )
  }
  if (kind === 'clinic') {
    return (
      <div className="screen-art clinic-art" aria-hidden="true">
        <div className="phone-ui">
          <div className="phone-status"><span>9:41</span><span>● ● ▰</span></div>
          <small>PATIENT DASHBOARD</small><strong>UPCOMING<br />APPOINTMENT</strong>
          <div className="appointment"><i>✚</i><span>Appointment details<small>View or manage booking</small></span><b>›</b></div>
          <div className="phone-nav"><i>⌂</i><i>▤</i><i>♡</i><i>◉</i></div>
        </div>
        <span className="screen-label">PATIENT PORTAL</span>
      </div>
    )
  }
  if (kind === 'remembo') {
    return (
      <div className="screen-art remembo-art" aria-hidden="true">
        <div className="phone-ui reminder-ui">
          <div className="phone-status"><span>9:41</span><span>● ● ▰</span></div>
          <small>TODAY · 3 REMINDERS</small><strong>YOUR<br />REMINDERS</strong>
          <div className="reminder-row"><i>◷</i><span>Take a little break<small>09:30 · Daily</small></span><b>♪</b></div>
          <div className="reminder-row"><i>♟</i><span>Chess practice<small>06:00 PM · Mon, Wed</small></span><b>♪</b></div>
          <div className="phone-nav"><i>⌂</i><i>＋</i><i>◷</i><i>⚙</i></div>
        </div>
        <span className="screen-label">REMEMBO / ALARMS, YOUR WAY</span>
      </div>
    )
  }
  return (
    <div className="screen-art hush-art" aria-hidden="true">
      <div className="hallway">
        <div className="hall-door"><span>?</span></div>
        <div className="hall-glow" />
        <div className="hall-floor" />
      </div>
      <span className="game-caption">DON'T TRUST THE SHAPE OF THE ROOM.</span>
      <span className="screen-label">IN YOUR HEAD / CHAPTER 01</span>
    </div>
  )
}

function ProjectMachine({ project, number }: { project: Project; number: number }) {
  return (
    <article className={`project-machine ${project.screen}`}>
      <div className="cabinet-top">
        <span className="cabinet-number">PROJECT {String(number).padStart(2, '0')}</span>
        <span className="cabinet-lights"><i /></span>
      </div>
      <div className="cabinet-bezel">
        <div className="cabinet-screen">
          {project.imageUrl ? (
            <img className="project-preview-image" src={project.imageUrl} alt={`${project.title} project preview`} />
          ) : (
            <ScreenArt kind={project.screen} />
          )}
          <div className="scanlines" />
        </div>
      </div>
      <div className="cabinet-controls">
        <div className="control-stick"><i /></div>
        <div className="control-buttons"><i /><i /><i /></div>
        <span className="cabinet-brand">KARMA</span>
      </div>
      <div className="machine-foot" />
      <div className="project-info">
        <div className="project-meta"><span>{project.type}</span><span className="project-status">{project.status}</span></div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="project-tags">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
        <div className="project-links">
          {project.href.trim() && (
            <a className="project-link" href={project.href} target="_blank" rel="noreferrer">
              {project.linkLabel || 'VIEW PROJECT'} <span aria-hidden="true">↗</span>
            </a>
          )}
          {project.githubHref?.trim() && (
            <a className="project-link" href={project.githubHref} target="_blank" rel="noreferrer">
              GITHUB SOURCE <span aria-hidden="true">↗</span>
            </a>
          )}
          {!project.href.trim() && !project.githubHref?.trim() && (
            <span className="project-link project-link-muted">{project.status}</span>
          )}
        </div>
      </div>
    </article>
  )
}

function setArcadeTilt(element: HTMLElement, x: number, y: number) {
  element.style.setProperty('--tilt-x', x.toFixed(3))
  element.style.setProperty('--tilt-y', y.toFixed(3))
}

function HeroArcade({ name, photoUrl }: { name: string; photoUrl: string }) {
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5))
    const y = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5))
    setArcadeTilt(event.currentTarget, x, y)
  }

  return (
    <div className="hero-visual" onPointerMove={handlePointerMove} onPointerLeave={(event) => setArcadeTilt(event.currentTarget, 0, 0)}>
      <div className="hero-arcade" role="img" aria-label={`${name} portrait in an arcade cabinet`}>
        <div className="arcade-cabinet">
          <div className="arcade-side" aria-hidden="true" />
          <div className="arcade-face">
            <div className="arcade-hood" aria-hidden="true">
              <div className="arcade-marquee">
                <span className="marquee-title">{name}</span>
                <span className="marquee-sub">PLAYER 01 · READY</span>
                <span className="marquee-pixels"><i /><i /><i /></span>
              </div>
            </div>
            <div className="arcade-screen-frame">
              <div className="portrait-screen">
                <div className="screen-crt" aria-hidden="true">
                  <span className="screen-stars" />
                  <span className="screen-spot" />
                  <span className="screen-grid" />
                  <span className="screen-scan" />
                  <span className="screen-hud"><span><b>1UP</b>000137</span><span><b>HI</b>999999</span></span>
                </div>
                {photoUrl ? (
                  <>
                    <span className="head-glow" aria-hidden="true" />
                    <div className="portrait-clip">
                      {/* Stacked twice: background-removed portraits are often slightly see-through. */}
                      <img className="hero-photo hero-photo-base" src={photoUrl} alt="" />
                      <img className="hero-photo" src={photoUrl} alt="" />
                    </div>
                  </>
                ) : (
                  <div className="portrait-placeholder"><span>UPLOAD A<br />TRANSPARENT<br />PORTRAIT</span></div>
                )}
                <div className="screen-glass" aria-hidden="true"><span className="screen-reflection" /></div>
              </div>
            </div>
            <div className="arcade-deck" aria-hidden="true">
              <div className="arcade-console">
                <div className="arcade-joystick"><i /></div>
                <div className="arcade-buttons"><i /><i /><i /></div>
                <span className="console-label">PRESS START</span>
              </div>
              <div className="arcade-deck-lip"><span>1P</span><span>2P</span></div>
            </div>
            <div className="arcade-body" aria-hidden="true">
              <div className="arcade-speaker"><i /><i /><i /><i /><i /><i /></div>
              <div className="coin-door"><span><i />25¢</span><span><i />25¢</span></div>
              <div className="arcade-nameplate">{name} / 001</div>
            </div>
          </div>
        </div>
        <div className="arcade-shadow" aria-hidden="true" />
      </div>
      <span className="hero-arcade-caption">INSERT COIN · PRESS START</span>
    </div>
  )
}

function PortfolioPage() {
  const [content, setContent] = useState<PortfolioContent>(DEFAULT_CONTENT)
  const [loadError, setLoadError] = useState('')
  const [contactMessage, setContactMessage] = useState('')
  const [contactError, setContactError] = useState(false)
  const [sendingContact, setSendingContact] = useState(false)

  useEffect(() => {
    let active = true
    void fetchPublishedContent()
      .then((savedContent) => {
        if (active) setContent(savedContent)
      })
      .catch((error: unknown) => {
        if (active) setLoadError(errorMessage(error))
      })
    return () => {
      active = false
    }
  }, [])

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setContactMessage('')
    setContactError(false)

    const form = event.currentTarget
    const fields = new FormData(form)
    const name = String(fields.get('name') ?? '').trim()
    const email = String(fields.get('email') ?? '').trim()
    const message = String(fields.get('message') ?? '').trim()

    if (!content.contactEmail.trim()) {
      setContactError(true)
      setContactMessage('Contact email is not configured yet.')
      return
    }

    setSendingContact(true)
    try {
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(content.contactEmail.trim())}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _replyto: email,
          _subject: `Portfolio inquiry from ${name}`,
          _template: 'table',
          _honey: String(fields.get('_honey') ?? ''),
        }),
      })

      let payload: unknown
      try {
        payload = await response.json()
      } catch {
        throw new Error('The email service returned an unreadable response. Please try again.')
      }

      if (!response.ok || !isFormSubmitSuccess(payload)) {
        throw new Error(formSubmitMessage(payload) || 'Your message could not be sent. Please try again.')
      }

      form.reset()
      setContactMessage('Message sent. Thanks for getting in touch!')
    } catch (submitError: unknown) {
      setContactError(true)
      setContactMessage(errorMessage(submitError))
    } finally {
      setSendingContact(false)
    }
  }

  return (
    <main>
      {loadError && <p className="public-load-error" role="alert">{loadError} Showing the starter content.</p>}
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label={`${content.name} home`}><span className="wordmark-icon">K</span><span>{content.name}</span></a>
        <nav aria-label="Main navigation">
          <a href="#projects">PROJECTS <span>{String(content.projects.length).padStart(2, '0')}</span></a>
          <a href="#about">ABOUT</a>
          <a href="#contact">CONTACT</a>
        </nav>
      </header>

      <section className="hero-section" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> {content.roleLine}</p>
          <h1 className="karma-title">{content.heroTitle}</h1>
          <p className="karma-tagline">{content.tagline}</p>
          <p className="hero-description">{content.heroDescription}</p>
          <div className="hero-actions">
            <a className="arcade-button" href="#projects">VIEW PROJECTS <span aria-hidden="true">↓</span></a>
            <a className="text-link" href="#about">ABOUT ME <span aria-hidden="true">↘</span></a>
          </div>
          <div className="hero-stats">
            <strong>{String(content.projects.length).padStart(2, '0')}</strong><span>PROJECTS</span><i /><strong>03</strong><span>PLATFORMS</span>
          </div>
        </div>

        <HeroArcade name={content.name} photoUrl={content.heroPhotoUrl} />
        <div className="hero-bottomline"><span>SCROLL TO PROJECTS</span><span className="scroll-line" /><span>↓</span></div>
      </section>

      <section className="ticker" aria-label="Areas of expertise">
        <div className="ticker-track"><span>WEB DEVELOPMENT</span><span>MOBILE APPS</span><span>GAME DEVELOPMENT</span></div>
      </section>

      <section className="projects-section section-wrap" id="projects">
        <div className="section-heading">
          <div><p className="eyebrow"><span className="eyebrow-line" /> SELECTED WORK / 01—{String(content.projects.length).padStart(2, '0')}</p><h2>PROJECTS</h2></div>
          <p className="section-note">Web · mobile · game development</p>
        </div>
        <div className="project-grid">
          {content.projects.map((project, index) => <ProjectMachine key={project.id} project={project} number={index + 1} />)}
        </div>
        <div className="projects-footer"><span>{String(content.projects.length).padStart(2, '0')} PROJECTS</span><span>WEB · MOBILE · GAME</span></div>
      </section>

      <section className="about-section" id="about">
        <div className="about-inner section-wrap">
          <div className="about-heading">
            <p className="eyebrow"><span className="eyebrow-line" /> ABOUT</p>
            <h2>ABOUT<br /><em>ME.</em></h2>
            {content.aboutPhotoUrl && <img className="about-photo" src={content.aboutPhotoUrl} alt={`${content.name} outside the arcade`} />}
          </div>
          <div className="about-content">
            <p className="about-intro">{content.aboutText}</p>
            <div className="skills-board">
              <div className="skills-board-head"><span>TECH STACK</span></div>
              {content.skillGroups.map((group) => (
                <div className="skill-row" key={group.label}><strong>{group.label}</strong><span>{group.skills}</span></div>
              ))}
            </div>
          </div>
        </div>
        <div className="interest-details section-wrap">
          <div className="interest-heading">
            <p className="eyebrow"><span className="eyebrow-line" /> INTERESTS</p>
            <h3>OUTSIDE <em>DEVELOPMENT.</em></h3>
          </div>
          <div className="interest-grid">
            {content.interests.map((interest) => (
              <article className="interest-card" key={interest.title}>
                <span className="interest-number">{interest.label}</span>
                <h4>{interest.title}</h4>
                <p>{interest.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section section-wrap" id="contact">
        <div className="contact-card">
          <div className="contact-top"><span>CONTACT</span><span>DIRECT LINE / 001</span></div>
          <div className="contact-main">
            <div className="contact-intro">
              <p className="eyebrow"><span className="eyebrow-line" /> HAVE A PROJECT IN MIND?</p>
              <h2>LET’S<br /><em>TALK.</em></h2>
              <p>Share an idea, a question, or a problem you’re trying to solve. I’ll get back to you by email.</p>
              <ul className="contact-points">
                <li><span>01</span>Web apps &amp; sites</li>
                <li><span>02</span>Mobile apps</li>
                <li><span>03</span>Games</li>
              </ul>
            </div>
            {content.contactEmail ? (
              <form className="contact-form" onSubmit={handleContactSubmit}>
                <div className="contact-form-head"><span><i /> NEW MESSAGE</span><span>TO: {content.name}</span></div>
                <div className="contact-form-body">
                  <div className="contact-form-row">
                    <label className="contact-field">
                      <span>01 / NAME</span>
                      <input name="name" autoComplete="name" maxLength={100} placeholder="Your name" required />
                    </label>
                    <label className="contact-field">
                      <span>02 / EMAIL</span>
                      <input name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required />
                    </label>
                  </div>
                  <label className="contact-field">
                    <span>03 / MESSAGE</span>
                    <textarea name="message" rows={6} maxLength={5000} placeholder="Tell me about your project…" required />
                  </label>
                  <label className="contact-honeypot" aria-hidden="true">
                    Leave this field empty
                    <input name="_honey" type="text" tabIndex={-1} autoComplete="off" />
                  </label>
                  <div className="contact-form-actions">
                    <button className="arcade-button" type="submit" disabled={sendingContact}>
                      {sendingContact ? 'SENDING…' : 'SEND MESSAGE'} <span aria-hidden="true">↗</span>
                    </button>
                    <p className="contact-provider-note">Delivered via FormSubmit.</p>
                  </div>
                  {contactMessage && <p className={`contact-form-message${contactError ? ' is-error' : ''}`} role={contactError ? 'alert' : 'status'}>{contactMessage}</p>}
                </div>
              </form>
            ) : (
              <span className="contact-link-missing">ADD A CONTACT EMAIL IN ADMIN</span>
            )}
          </div>
          <div className="contact-bottom"><span>{content.name} / DEVELOPER</span><span>WEB · MOBILE · GAMES</span></div>
        </div>
      </section>

      <footer className="site-footer"><span>© {currentYear} {content.name}</span><a href="#home">BACK TO TOP ↑</a><a href="/admin">ADMIN</a></footer>
    </main>
  )
}

export default function App() {
  return window.location.pathname === '/admin' ? <AdminPanel /> : <PortfolioPage />
}
