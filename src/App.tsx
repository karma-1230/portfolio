import { useEffect, useState } from 'react'
import './App.css'
import AdminPanel from './AdminPanel'
import { DEFAULT_CONTENT, type PortfolioContent, type Project } from './data/portfolio'
import { fetchPublishedContent } from './lib/supabase'

const currentYear = new Date().getFullYear()

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Could not load the latest portfolio content.'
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

function PortfolioPage() {
  const [content, setContent] = useState<PortfolioContent>(DEFAULT_CONTENT)
  const [loadError, setLoadError] = useState('')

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

        <div className="hero-visual">
          <div className="hero-monitor">
            <div className="monitor-top"><span>KARMA / PORTRAIT</span><span className="monitor-led" /></div>
            <div className="monitor-frame">
              <div className="portrait-scene">
                {content.heroPhotoUrl ? <img className="hero-photo" src={content.heroPhotoUrl} alt={`${content.name} portrait`} /> : (
                  <div className="portrait-placeholder"><span>ADD YOUR PHOTO</span></div>
                )}
              </div>
            </div>
            <div className="monitor-controls"><span className="monitor-logo">{content.name} / 001</span><div className="monitor-dial"><i /></div><div className="monitor-button" /></div>
            <div className="monitor-neck" /><div className="monitor-base" />
          </div>
        </div>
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
          <div className="contact-top"><span>CONTACT</span></div>
          <div className="contact-main"><p className="eyebrow">HAVE A PROJECT IN MIND?</p><h2>LET’S<br /><em>TALK.</em></h2><p>Share an idea, a question, or a problem you’re trying to solve.</p>
            {content.contactEmail ? <a className="arcade-button" href={`mailto:${content.contactEmail}`}>GET IN TOUCH <span aria-hidden="true">↗</span></a> : <span className="contact-link-missing">CONTACT EMAIL TO ADD</span>}
          </div>
          <div className="contact-bottom"><span>{content.name} / DEVELOPER</span></div>
        </div>
      </section>

      <footer className="site-footer"><span>© {currentYear} {content.name}</span><a href="#home">BACK TO TOP ↑</a><a href="/admin">ADMIN</a></footer>
    </main>
  )
}

export default function App() {
  return window.location.pathname === '/admin' ? <AdminPanel /> : <PortfolioPage />
}
