import { Component, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languages from './utils/languageData.json'
import { loadFonts } from './utils/fonts'
import { buildAtlas } from './utils/textAtlas'
import { buildFlower } from './utils/petalCoordinates'
import Experience from './components/Experience'
import { giftConfig } from './config/giftConfig'

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.error('No se pudo iniciar la escena 3D:', error); this.props.onFailure() }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch { return false }
}

function LightFlower() {
  return <svg className="light-flower" viewBox="0 0 300 460" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.2">
    <path d="M150 423 C149 353 151 287 150 202 M150 352 C125 319 104 321 92 323 C102 343 122 355 150 352 M150 306 C173 279 193 281 205 282 C194 301 175 311 150 306" />
    <path d="M150 211 C104 199 84 164 92 125 C98 94 124 73 150 62 C176 73 202 94 208 125 C216 164 196 199 150 211Z" />
    <path d="M150 210 C113 188 109 139 150 93 C191 139 187 188 150 210Z M150 210 C127 178 132 130 150 93 C168 130 173 178 150 210Z M92 125 C111 131 130 151 150 183 C170 151 189 131 208 125" />
  </g></svg>
}

export default function App() {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading')
  const [phase, setPhase] = useState('welcome')
  const [playId, setPlayId] = useState(0)
  const [muted, setMuted] = useState(false)
  const audio = useRef(null)
  const fade = useRef(null)
  const compact = Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.deviceMemory && navigator.deviceMemory <= 4)
  const musicUrl = giftConfig.musicFile ? `${import.meta.env.BASE_URL}${giftConfig.musicFile.replace(/^\/+/, '')}` : ''

  useEffect(() => {
    if (!supportsWebGL()) { setStatus('fallback'); return }
    let cancelled = false
    loadFonts().then((stacks) => {
      if (cancelled) return
      const atlas = buildAtlas(languages, stacks)
      const flower = buildFlower(atlas.entries, { density: compact ? 0.6 : 1 })
      if (!cancelled) { setData({ atlas, flower }); setStatus('ready') }
    }).catch((error) => { console.error('No se pudo preparar la flor:', error); if (!cancelled) setStatus('fallback') })
    return () => { cancelled = true }
  }, [])

  const fadeAudio = useCallback((target, pause = false) => {
    const el = audio.current
    if (!el) return
    cancelAnimationFrame(fade.current)
    const from = el.volume, start = performance.now()
    const tick = (now) => {
      const progress = Math.min((now - start) / 1200, 1)
      el.volume = Math.max(0, Math.min(1, from + (target - from) * progress))
      if (progress < 1) fade.current = requestAnimationFrame(tick)
      else if (pause) el.pause()
    }
    fade.current = requestAnimationFrame(tick)
  }, [])
  useEffect(() => () => cancelAnimationFrame(fade.current), [])

  const start = () => {
    setPhase('growing')
    if (audio.current && !muted) {
      audio.current.volume = 0
      audio.current.play().then(() => fadeAudio(giftConfig.volume)).catch(() => setMuted(true))
    }
    if (status === 'fallback') window.setTimeout(() => setPhase('complete'), 1800)
  }
  const replay = () => { fadeAudio(0, true); setPhase('welcome'); setPlayId((n) => n + 1) }
  const toggleMusic = () => {
    if (!audio.current) return
    if (!muted) { setMuted(true); fadeAudio(0, true) }
    else { setMuted(false); audio.current.play().then(() => fadeAudio(giftConfig.volume)).catch(() => setMuted(true)) }
  }
  const complete = useCallback(() => setPhase('complete'), [])
  const sceneFailure = useCallback(() => { setStatus('fallback'); setPhase('complete') }, [])
  const fallback = <div className="fallback-scene"><LightFlower /></div>

  return <main className={`gift phase-${phase}`} style={{ '--rose': giftConfig.colors.accent, '--ink': giftConfig.colors.background, '--cream': giftConfig.colors.text }}>
    <div className="stars" aria-hidden="true" />
    {phase !== 'welcome' && (status === 'ready' ? <SceneBoundary fallback={fallback} onFailure={sceneFailure}>
      <Canvas style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} dpr={[1, compact ? 1.25 : 2]} gl={{ antialias: false, powerPreference: 'high-performance' }} camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }} fallback={fallback}>
        <Experience key={playId} atlas={data.atlas} flower={data.flower} playId={playId} onComplete={complete} compact={compact} />
      </Canvas>
    </SceneBoundary> : fallback)}
    {musicUrl && <audio ref={audio} src={musicUrl} loop preload="none" />}
    {phase !== 'welcome' && musicUrl && <button className="sound-control" type="button" onClick={toggleMusic} aria-label={muted ? 'Activar música' : 'Silenciar música'}>{muted ? 'Música apagada' : 'Música encendida'}</button>}
    {phase === 'welcome' && <section className="welcome" aria-labelledby="welcome-title"><div className="welcome-inner">
      <span className="ornament" aria-hidden="true">✦</span>
      {giftConfig.recipient && <p className="recipient">Para {giftConfig.recipient}</p>}
      <h1 id="welcome-title">{giftConfig.welcomeTitle}</h1>
      <p className="intro">{giftConfig.welcomeMessage}</p>
      <button className="discover" type="button" onClick={start} disabled={status === 'loading'}>{status === 'loading' ? 'Preparando algo especial…' : giftConfig.buttonText}</button>
      {status === 'fallback' && <p className="notice">La vista 3D no está disponible en este dispositivo. Hemos preparado una versión ligera para ti.</p>}
    </div><span className="welcome-foot" aria-hidden="true">UN PEQUEÑO MOMENTO PARA TI</span></section>}
    {phase === 'complete' && <section className="dedication" aria-label="Dedicatoria"><div className="dedication-inner">
      <span className="dedication-mark" aria-hidden="true">✦</span>
      <p className="dedication-lead">{giftConfig.dedicationLead}</p>
      <p>{giftConfig.dedicationMessage}</p>
      <p className="signature">{giftConfig.signature}</p>
      <button className="replay" type="button" onClick={replay}>Volver a vivir este momento <span aria-hidden="true">↗</span></button>
    </div></section>}
  </main>
}
