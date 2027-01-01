import { useEffect, useRef, useState } from "react"
import axios from "axios"
import { BASE_URL } from "../config"

const SWIPE_THRESHOLD = 90
const clamp = (n) => Math.max(0, Math.min(1, n))

const css = `
  .feed-root { min-height: 100vh; min-height: calc(100dvh - 4rem); }
  .swipe-size, .swipe-controls { flex: none; width: min(88vw, 22rem); }
  .swipe-size { height: min(64vh, 30rem); }
  @media (max-height: 640px) { .swipe-about { display: none; } }
  @media (max-height: 500px) {
    .feed-title { display: none; }
    .swipe-size { height: min(54vh, 16rem); }
  }
`

const CardFace = ({ profile }) => {
  const name = [profile.firstName, profile.lastName].filter(Boolean).join(" ")
  const skills = profile.skills || []

  return <>
    <img
      src={profile.photoUrl}
      alt={name}
      className="absolute inset-0 h-full w-full object-cover object-top"
      draggable="false"
    />
    <div
      className="absolute inset-x-0 bottom-0 h-2/3"
      style={{ background: "linear-gradient(to top, rgba(0,0,0,0.92), rgba(0,0,0,0.55) 55%, rgba(0,0,0,0))" }}
    />

    <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-4 text-white shadow-lg backdrop-blur-sm sm:inset-x-5 sm:bottom-5 sm:p-5">
      <h2 className="text-xl font-bold leading-tight drop-shadow-md sm:text-2xl">
        {name}{profile.age ? `, ${profile.age}` : ""}
      </h2>
      <p className="text-xs font-medium uppercase tracking-wide text-white/70">{profile.gender}</p>

      <p className="swipe-about mt-1 line-clamp-2 text-sm leading-snug text-white/90">{profile.about}</p>

      <div className="mt-2 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <span
            key={skill}
            className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-medium leading-none backdrop-blur-sm"
          >
            {skill}
          </span>
        ))}
      </div>
    </div>
  </>
}

const SwipeCard = ({ profile, onDecision, isLeaving, direction }) => {
  const startX = useRef(null)
  const [dragX, setDragX] = useState(0)

  const onPointerDown = (e) => {
    if (isLeaving) return
    startX.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    if (startX.current !== null) setDragX(e.clientX - startX.current)
  }

  const onPointerUp = (e) => {
    if (startX.current === null) return
    const distance = e.clientX - startX.current
    startX.current = null

    if (distance < -SWIPE_THRESHOLD) onDecision("ignore")
    else if (distance > SWIPE_THRESHOLD) onDecision("interested")
    else setDragX(0)
  }

  const transform = isLeaving
    ? `translateX(${direction * 120}vw) rotate(${direction * 18}deg)`
    : `translateX(${dragX}px) rotate(${dragX / 18}deg)`

  const likeOpacity = isLeaving ? (direction > 0 ? 1 : 0) : clamp(dragX / SWIPE_THRESHOLD)
  const nopeOpacity = isLeaving ? (direction < 0 ? 1 : 0) : clamp(-dragX / SWIPE_THRESHOLD)

  return (
    <div
      className="absolute inset-0 z-0 cursor-grab touch-none select-none overflow-hidden rounded-3xl bg-slate-800 shadow-2xl active:cursor-grabbing"
      style={{ transform, transition: isLeaving || dragX === 0 ? "transform 300ms ease" : "none" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        startX.current = null
        setDragX(0)
      }}
    >
      <CardFace profile={profile} />

      <span
        className="pointer-events-none absolute left-5 top-6 -rotate-12 rounded-lg border-4 border-emerald-400 px-3 py-1 text-2xl font-extrabold tracking-wider text-emerald-400"
        style={{ opacity: likeOpacity }}
      >
        LIKE
      </span>
      <span
        className="pointer-events-none absolute right-5 top-6 rotate-12 rounded-lg border-4 border-rose-500 px-3 py-1 text-2xl font-extrabold tracking-wider text-rose-500"
        style={{ opacity: nopeOpacity }}
      >
        NOPE
      </span>
    </div>
  )
}

const ActionButton = ({ label, onClick, disabled, className, children }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    className={`btn h-12 min-w-0 flex-1 gap-1 rounded-full px-2 text-xs font-semibold shadow-lg transition hover:scale-[1.02] active:scale-95 disabled:opacity-60 sm:gap-2 sm:px-3 sm:text-sm ${className}`}
  >
    {children}
  </button>
)

const Feed = () => {
  const [profiles, setProfiles] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const [isLeaving, setIsLeaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [pendingDecision, setPendingDecision] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let isActive = true
    axios.get(`${BASE_URL}/feed`, {
      params: { page: 1, limit: 50 },
      withCredentials: true,
    })
      .then((response) => {
        if (!isActive) return
        setProfiles(response.data.data || [])
        setCurrentIndex(0)
      })
      .catch((requestError) => {
        if (isActive) setError(requestError.response?.data?.message || "Could not load profiles.")
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  const currentProfile = profiles[currentIndex]
  const nextProfile = profiles[currentIndex + 1]

  const handleDecision = async (decision) => {
    if (isLeaving || pendingDecision || !currentProfile) return
    setPendingDecision(true)
    setError("")
    try {
      await axios.post(
        `${BASE_URL}/request/send/${decision}/${currentProfile._id}`,
        {},
        { withCredentials: true }
      )
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save your decision.")
      setPendingDecision(false)
      return
    }

    setDirection(decision === "ignore" ? -1 : 1)
    setIsLeaving(true)
    window.setTimeout(() => {
      setCurrentIndex((index) => index + 1)
      setIsLeaving(false)
      setDirection(0)
      setPendingDecision(false)
    }, 300)
  }

  const retryFeed = () => {
    setIsLoading(true)
    setError("")
    axios.get(`${BASE_URL}/feed`, {
      params: { page: 1, limit: 50 },
      withCredentials: true,
    })
      .then((response) => {
        setProfiles(response.data.data || [])
        setCurrentIndex(0)
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Could not load profiles.")
      })
      .finally(() => setIsLoading(false))
  }

  return (
    <section className="feed-root flex w-full flex-col items-center justify-center gap-3 overflow-x-hidden bg-base-200 px-4 py-4">
      <style>{css}</style>

      <header className="feed-title shrink-0 text-center">
        <h1 className="text-xl font-bold">Discover</h1>
      </header>

      {error && <p role="alert" className="alert alert-error w-full max-w-md">{error}</p>}

      {isLoading ? (
        <p className="py-12 text-base-content/60">Loading profiles…</p>
      ) : currentProfile ? (
        <>
          <div className="swipe-size relative">
            {nextProfile && (
              <div className="absolute inset-0 scale-95 overflow-hidden rounded-3xl bg-slate-800 shadow-lg">
                <CardFace profile={nextProfile} />
                <div className="absolute inset-0 bg-black/40" />
              </div>
            )}

            <SwipeCard
              key={currentProfile._id}
              profile={currentProfile}
              onDecision={handleDecision}
              isLeaving={isLeaving || pendingDecision}
              direction={direction}
            />
          </div>

          <div className="swipe-controls flex items-center justify-center gap-3 pb-3">
            <ActionButton
              label="Ignore"
              disabled={isLeaving || pendingDecision}
              onClick={() => handleDecision("ignore")}
              className="btn-error text-error-content"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
              <span>Ignore</span>
            </ActionButton>

            <ActionButton
              label="Interested"
              disabled={isLeaving || pendingDecision}
              onClick={() => handleDecision("interested")}
              className="btn-success text-success-content"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="currentColor" aria-hidden="true">
                <path d="M12 21s-7.5-4.8-9.6-9.6C.9 8 3 4.5 6.4 4.5c2 0 3.7 1 4.6 2.6l1 1.7 1-1.7c.9-1.6 2.6-2.6 4.6-2.6 3.4 0 5.5 3.5 4 6.9C19.5 16.2 12 21 12 21z" />
              </svg>
              <span>Interested</span>
            </ActionButton>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-lg font-semibold">{error ? "Profiles are unavailable." : "No more profiles right now."}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={retryFeed}>
            Try again
          </button>
        </div>
      )}
    </section>
  )
}

export default Feed