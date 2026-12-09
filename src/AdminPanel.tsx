import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import './Admin.css'
import { DEFAULT_CONTENT, type Interest, type PortfolioContent, type Project, type SkillGroup } from './data/portfolio'
import { getSupabaseClient, loadAdminContent, savePortfolioContent } from './lib/supabase'

const supabase = getSupabaseClient()

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function ImageUploadField({
  label,
  userId,
  folder,
  value,
  onChange,
}: {
  label: string
  userId: string
  folder: string
  value: string
  onChange: (url: string) => void
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
    if (!allowedTypes.includes(file.type)) {
      setError('Choose a JPG, PNG, WebP, or AVIF image.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Images must be 8 MB or smaller.')
      return
    }
    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    setUploading(true)
    setError('')
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const path = `${userId}/${folder}/${crypto.randomUUID()}-${safeName}`
    try {
      const { error: uploadError } = await supabase.storage
        .from('portfolio-images')
        .upload(path, file, { cacheControl: '3600', contentType: file.type, upsert: false })
      if (uploadError) throw new Error(`Image upload failed: ${uploadError.message}`)

      const { data } = supabase.storage.from('portfolio-images').getPublicUrl(path)
      onChange(data.publicUrl)
    } catch (uploadError) {
      setError(messageFromError(uploadError))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="image-field">
      <label className="admin-label">
        {label}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleUpload} disabled={uploading} />
      </label>
      {uploading && <span className="admin-help">Uploading image…</span>}
      {error && <span className="admin-error" role="alert">{error}</span>}
      {value && (
        <div className="image-preview">
          <img src={value} alt={`${label} preview`} />
          <button type="button" className="admin-button secondary" onClick={() => onChange('')}>Remove image</button>
        </div>
      )}
    </div>
  )
}

function TextField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  placeholder?: string
}) {
  return (
    <label className="admin-label">
      {label}
      <input type={type} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  rows?: number
}) {
  return (
    <label className="admin-label">
      {label}
      <textarea rows={rows} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

export default function AdminPanel() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [userId, setUserId] = useState('')
  const [hasSession, setHasSession] = useState(false)
  const [content, setContent] = useState<PortfolioContent>(DEFAULT_CONTENT)
  const [checkingSession, setCheckingSession] = useState(Boolean(supabase))
  const [authorized, setAuthorized] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let active = true

    async function restoreSession() {
      setCheckingSession(true)
      try {
        const { data, error: sessionError } = await client.auth.getSession()
        if (sessionError) throw sessionError
        if (!active || !data.session) return

        const accountId = data.session.user.id
        setHasSession(true)
        setEmail(data.session.user.email ?? '')
        setUserId(accountId)
        const savedContent = await loadAdminContent(accountId)
        if (!active) return
        setContent(savedContent)
        setAuthorized(true)
      } catch (sessionError) {
        if (active) setError(messageFromError(sessionError))
      } finally {
        if (active) setCheckingSession(false)
      }
    }

    void restoreSession()
    return () => {
      active = false
    }
  }, [])

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!supabase) return

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) throw signInError
      setHasSession(true)
      setUserId(data.user.id)
      const savedContent = await loadAdminContent(data.user.id)
      setContent(savedContent)
      setAuthorized(true)
      setNotice('Signed in. Your latest published content is loaded.')
    } catch (signInError) {
      setError(messageFromError(signInError))
    }
  }

  async function handleSignOut() {
    setError('')
    if (!supabase) return
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) {
      setError(`Could not sign out: ${signOutError.message}`)
      return
    }
    setAuthorized(false)
    setHasSession(false)
    setUserId('')
    setContent(DEFAULT_CONTENT)
    setNotice('')
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSaving(true)
    try {
      await savePortfolioContent(content)
      setNotice('Changes saved and published.')
    } catch (saveError) {
      setError(messageFromError(saveError))
    } finally {
      setSaving(false)
    }
  }

  function updateProject(index: number, patch: Partial<Project>) {
    setContent((current) => ({
      ...current,
      projects: current.projects.map((project, projectIndex) =>
        projectIndex === index ? { ...project, ...patch } : project,
      ),
    }))
  }

  function updateSkill(index: number, patch: Partial<SkillGroup>) {
    setContent((current) => ({
      ...current,
      skillGroups: current.skillGroups.map((skill, skillIndex) =>
        skillIndex === index ? { ...skill, ...patch } : skill,
      ),
    }))
  }

  function updateInterest(index: number, patch: Partial<Interest>) {
    setContent((current) => ({
      ...current,
      interests: current.interests.map((interest, interestIndex) =>
        interestIndex === index ? { ...interest, ...patch } : interest,
      ),
    }))
  }

  function updateProjectImage(index: number, imageUrl: string) {
    updateProject(index, { imageUrl })
  }

  function addProject() {
    const id = `project-${crypto.randomUUID()}`
    setContent((current) => ({
      ...current,
      projects: [...current.projects, {
        id,
        type: 'WEB / PROJECT TYPE',
        title: 'New project',
        description: '',
        technologies: [],
        status: 'IN DEVELOPMENT',
        linkLabel: 'VIEW PROJECT',
        href: '',
        githubHref: '',
        imageUrl: '',
        screen: 'hush',
      }],
    }))
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <a className="admin-brand" href="/">KARMA <span>/ ADMIN</span></a>
        <a href="/">VIEW SITE ↗</a>
      </header>

      <section className="admin-content">
        <div className="admin-heading">
          <p className="admin-kicker">PORTFOLIO CONTROL PANEL</p>
          <h1>Site editor</h1>
          <p>Update your public portfolio. Saved changes are visible to all visitors.</p>
        </div>

        {!supabase ? (
          <div className="admin-message" role="status">
            Supabase is not configured yet. Add the project URL and anon key to <code>.env.local</code>, then follow the Supabase setup steps in the README.
          </div>
        ) : checkingSession ? (
          <div className="admin-message" role="status">Checking your sign-in…</div>
        ) : !authorized && hasSession ? (
          <div className="admin-signin">
            <h2>Admin access required</h2>
            <p>This signed-in account is not authorized to edit the portfolio.</p>
            {error && <p className="admin-error" role="alert">{error}</p>}
            <button type="button" className="admin-button secondary" onClick={handleSignOut}>SIGN OUT</button>
          </div>
        ) : !authorized ? (
          <form className="admin-signin" onSubmit={handleSignIn}>
            <h2>Admin sign in</h2>
            <p>Use the account added to the portfolio admin list.</p>
            <TextField label="Email" type="email" value={email} onChange={setEmail} />
            <TextField label="Password" type="password" value={password} onChange={setPassword} />
            {error && <p className="admin-error" role="alert">{error}</p>}
            <button className="admin-button" type="submit">SIGN IN</button>
          </form>
        ) : (
          <>
            <div className="admin-toolbar">
              <span>Signed in · {email || 'admin account'}</span>
              <button type="button" className="admin-button secondary" onClick={handleSignOut}>SIGN OUT</button>
            </div>
            <form className="editor-form" onSubmit={handleSave}>
              <section className="editor-section">
                <h2>Identity &amp; hero</h2>
                <div className="editor-grid">
                  <TextField label="Name" value={content.name} onChange={(name) => setContent((current) => ({ ...current, name }))} />
                  <TextField label="Tagline" value={content.tagline} onChange={(tagline) => setContent((current) => ({ ...current, tagline }))} />
                  <TextField label="Role line" value={content.roleLine} onChange={(roleLine) => setContent((current) => ({ ...current, roleLine }))} />
                  <TextField label="Hero title" value={content.heroTitle} onChange={(heroTitle) => setContent((current) => ({ ...current, heroTitle }))} />
                  <TextAreaField label="Hero introduction" value={content.heroDescription} onChange={(heroDescription) => setContent((current) => ({ ...current, heroDescription }))} rows={2} />
                  <ImageUploadField label="Hero photo" folder="hero" userId={userId} value={content.heroPhotoUrl} onChange={(heroPhotoUrl) => setContent((current) => ({ ...current, heroPhotoUrl }))} />
                </div>
              </section>

              <section className="editor-section">
                <h2>About &amp; contact</h2>
                <div className="editor-grid">
                  <TextAreaField label="About text" value={content.aboutText} onChange={(aboutText) => setContent((current) => ({ ...current, aboutText }))} />
                  <ImageUploadField label="About photo" folder="about" userId={userId} value={content.aboutPhotoUrl} onChange={(aboutPhotoUrl) => setContent((current) => ({ ...current, aboutPhotoUrl }))} />
                  <TextField label="Contact email" type="email" value={content.contactEmail} onChange={(contactEmail) => setContent((current) => ({ ...current, contactEmail }))} />
                </div>
              </section>

              <section className="editor-section">
                <div className="editor-section-heading">
                  <h2>Projects</h2>
                  <button type="button" className="admin-button secondary" onClick={addProject}>ADD PROJECT +</button>
                </div>
                {content.projects.map((project, index) => (
                  <details className="project-editor" key={project.id} open={index === 0}>
                    <summary>{project.title || `Project ${index + 1}`}</summary>
                    <div className="editor-grid">
                      <TextField label="Project name" value={project.title} onChange={(title) => updateProject(index, { title })} />
                      <TextField label="Category" value={project.type} onChange={(type) => updateProject(index, { type })} />
                      <TextField label="Status" value={project.status} onChange={(status) => updateProject(index, { status })} />
                      <TextField label="Link label" value={project.linkLabel} onChange={(linkLabel) => updateProject(index, { linkLabel })} />
                      <TextField label="Project URL (website, repo, or APK)" type="url" value={project.href} onChange={(href) => updateProject(index, { href })} />
                      <TextField label="GitHub repository URL" type="url" value={project.githubHref ?? ''} onChange={(githubHref) => updateProject(index, { githubHref })} />
                      <TextField label="Technologies (comma separated)" value={project.technologies.join(', ')} onChange={(value) => updateProject(index, { technologies: value.split(',').map((item) => item.trim()).filter(Boolean) })} />
                      <TextAreaField label="Description" value={project.description} onChange={(description) => updateProject(index, { description })} rows={3} />
                      <ImageUploadField label="Project image" folder={`projects/${project.id}`} userId={userId} value={project.imageUrl} onChange={(imageUrl) => updateProjectImage(index, imageUrl)} />
                      <button type="button" className="admin-button danger" onClick={() => setContent((current) => ({ ...current, projects: current.projects.filter((_, projectIndex) => projectIndex !== index) }))}>REMOVE PROJECT</button>
                    </div>
                  </details>
                ))}
              </section>

              <section className="editor-section">
                <h2>Skills</h2>
                {content.skillGroups.map((skill, index) => (
                  <div className="inline-editor" key={`${skill.label}-${index}`}>
                    <TextField label="Group" value={skill.label} onChange={(label) => updateSkill(index, { label })} />
                    <TextField label="Skills" value={skill.skills} onChange={(skills) => updateSkill(index, { skills })} />
                    <button type="button" className="admin-button danger" onClick={() => setContent((current) => ({ ...current, skillGroups: current.skillGroups.filter((_, skillIndex) => skillIndex !== index) }))}>REMOVE</button>
                  </div>
                ))}
                <button type="button" className="admin-button secondary" onClick={() => setContent((current) => ({ ...current, skillGroups: [...current.skillGroups, { label: 'NEW GROUP', skills: '' }] }))}>ADD SKILL GROUP +</button>
              </section>

              <section className="editor-section">
                <h2>Interests</h2>
                {content.interests.map((interest, index) => (
                  <div className="interest-editor" key={`${interest.label}-${index}`}>
                    <TextField label="Label" value={interest.label} onChange={(label) => updateInterest(index, { label })} />
                    <TextField label="Title" value={interest.title} onChange={(title) => updateInterest(index, { title })} />
                    <TextAreaField label="Description" value={interest.description} onChange={(description) => updateInterest(index, { description })} rows={3} />
                    <button type="button" className="admin-button danger" onClick={() => setContent((current) => ({ ...current, interests: current.interests.filter((_, interestIndex) => interestIndex !== index) }))}>REMOVE INTEREST</button>
                  </div>
                ))}
                <button type="button" className="admin-button secondary" onClick={() => setContent((current) => ({ ...current, interests: [...current.interests, { label: 'NEW INTEREST', title: '', description: '' }] }))}>ADD INTEREST +</button>
              </section>

              {error && <p className="admin-error" role="alert">{error}</p>}
              {notice && <p className="admin-success" role="status">{notice}</p>}
              <div className="save-bar">
                <span>Changes publish immediately after save.</span>
                <button className="admin-button" type="submit" disabled={saving}>{saving ? 'SAVING…' : 'SAVE & PUBLISH'}</button>
              </div>
            </form>
          </>
        )}
      </section>
    </main>
  )
}
