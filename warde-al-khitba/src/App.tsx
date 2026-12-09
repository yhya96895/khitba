import { useCallback, useEffect, useRef, useState } from "react"
import {
  SequenceVideoPlayer,
  type SequenceVideoPlayerHandle,
} from "./components/SequenceVideoPlayer"
import { invitation } from "./content/invitation.ar"
import { useCeremonyMusic } from "./hooks/useCeremonyMusic"
import { useReducedMotion } from "./hooks/useReducedMotion"
import { assetUrl } from "./assetUrl"
import { CEREMONY_TIMING } from "./ceremonyTiming"
import { buildMasterTimeline, onVideosComplete, revealAfterVideos } from "./timeline/masterTimeline"

const VIDEO_1 = assetUrl("assets/video/1.mp4")
const VIDEO_2 = assetUrl("assets/video/2.mp4")
const VIDEO_3 = assetUrl("assets/video/3.mp4")
/** 4:30 → second clip stops at 4.5 seconds */
const VIDEO_2_END_SEC = 4.5
/** third clip: play only from 9s to 10s */
const VIDEO_3_START_SEC = 9
const VIDEO_3_END_SEC = 10
type OpeningPhase = "hidden" | "together" | "idle"

export default function App() {
  const reducedMotion = useReducedMotion()
  const { play, toggleMute, muted, musicAvailable } = useCeremonyMusic()

  const [showDetails, setShowDetails] = useState(false)
  const [videoPhaseDone, setVideoPhaseDone] = useState(false)
  const [needsTap, setNeedsTap] = useState(false)
  const [openingPhase, setOpeningPhase] = useState<OpeningPhase>("hidden")
  const [inviteLinesVisible, setInviteLinesVisible] = useState(false)
  const [coupleNamesVisible, setCoupleNamesVisible] = useState(false)
  const [closingVisible, setClosingVisible] = useState(false)

  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const sequenceRef = useRef<SequenceVideoPlayerHandle>(null)
  const ceremonyTimersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  const invitationScreenRef = useRef<HTMLDivElement>(null)
  const detailsBtnRef = useRef<HTMLButtonElement>(null)

  const clearCeremonyTimers = useCallback(() => {
    ceremonyTimersRef.current.forEach((id) => clearTimeout(id))
    ceremonyTimersRef.current = []
  }, [])

  const scheduleCeremonyText = useCallback(() => {
    clearCeremonyTimers()
    setOpeningPhase("together")
    setInviteLinesVisible(false)
    setCoupleNamesVisible(false)
    setClosingVisible(false)
    const { openingTogetherMs, openingFadeMs, namesAfterInviteMs, closingAfterNamesMs } =
      CEREMONY_TIMING
    const inviteAt = openingTogetherMs + openingFadeMs
    const namesAt = inviteAt + namesAfterInviteMs
    ceremonyTimersRef.current.push(
      window.setTimeout(() => setOpeningPhase("idle"), openingTogetherMs),
    )
    ceremonyTimersRef.current.push(
      window.setTimeout(() => setOpeningPhase("hidden"), inviteAt),
    )
    ceremonyTimersRef.current.push(
      window.setTimeout(() => setInviteLinesVisible(true), inviteAt),
    )
    ceremonyTimersRef.current.push(
      window.setTimeout(() => setCoupleNamesVisible(true), namesAt),
    )
    ceremonyTimersRef.current.push(
      window.setTimeout(
        () => setClosingVisible(true),
        namesAt + closingAfterNamesMs,
      ),
    )
  }, [clearCeremonyTimers])

  const timelineRefs = useCallback(
    () => ({
      invitationScreen: invitationScreenRef.current,
      inviteExtras: [detailsBtnRef.current].filter(Boolean) as HTMLElement[],
      onSequenceVideoStart: () => {
        scheduleCeremonyText()
        sequenceRef.current?.playFromStart()
      },
      onInvitationReveal: () => play(),
    }),
    [play, scheduleCeremonyText],
  )

  const handleVideosComplete = useCallback(() => {
    setVideoPhaseDone(true)
    onVideosComplete(timelineRefs(), tlRef)
  }, [timelineRefs])

  const runTimeline = useCallback(() => {
    tlRef.current?.kill()
    setShowDetails(false)
    setVideoPhaseDone(false)
    setNeedsTap(false)
    setOpeningPhase("hidden")
    setInviteLinesVisible(false)
    setCoupleNamesVisible(false)
    setClosingVisible(false)
    clearCeremonyTimers()
    sequenceRef.current?.stop()

    invitationScreenRef.current
      ?.querySelectorAll<HTMLElement>("[data-scene]")
      .forEach((el) => {
        el.style.opacity = "0"
      })

    const tl = buildMasterTimeline(timelineRefs(), reducedMotion)
    tlRef.current = tl
    if (reducedMotion) {
      setVideoPhaseDone(true)
      setInviteLinesVisible(true)
      setCoupleNamesVisible(true)
      setClosingVisible(true)
      tlRef.current = revealAfterVideos(timelineRefs())
    } else {
      tl.play(0)
    }
  }, [clearCeremonyTimers, reducedMotion, timelineRefs])

  useEffect(() => {
    document.title = invitation.siteName
  }, [])

  useEffect(() => {
    const id = requestAnimationFrame(() => runTimeline())
    return () => {
      cancelAnimationFrame(id)
      tlRef.current?.kill()
      sequenceRef.current?.stop()
      clearCeremonyTimers()
    }
  }, [clearCeremonyTimers, runTimeline])

  return (
    <>
      <Controls
        muted={muted}
        musicAvailable={musicAvailable}
        showDetails={showDetails}
        onToggleMute={toggleMute}
        onReplay={() => {
          requestAnimationFrame(() => runTimeline())
        }}
      />

      <div className="stage">
        <SequenceVideoPlayer
          ref={sequenceRef}
          firstSrc={VIDEO_1}
          secondSrc={VIDEO_2}
          secondClipEndSec={VIDEO_2_END_SEC}
          thirdClip={{
            src: VIDEO_3,
            startSec: VIDEO_3_START_SEC,
            endSec: VIDEO_3_END_SEC,
          }}
          onSequenceComplete={handleVideosComplete}
          onPlayBlocked={() => setNeedsTap(true)}
        />

        <div
          className={`opening-script${openingPhase === "idle" ? " opening-script--idle" : ""}`}
          aria-live="polite"
        >
          {openingPhase !== "hidden" && (
            <>
              <p className="opening-line bismillah-hero">{invitation.opening}</p>
              <p className="opening-line quran-aya">{invitation.verse}</p>
            </>
          )}
        </div>

        {inviteLinesVisible && (
          <div
            className={`invite-hero${videoPhaseDone ? " invite-hero--after-video" : ""}`}
            aria-live="polite"
          >
            <p className="opening-line invite-hero-line">
              {invitation.invitationLine}
            </p>
          </div>
        )}

        {coupleNamesVisible && (
          <div className="couple-names-layer" aria-live="polite">
            <p className="couple-name couple-name--groom">{invitation.groomName}</p>
            <span className="couple-name-heart" aria-hidden="true">
              ♥
            </span>
            <p className="couple-name couple-name--bride">{invitation.brideName}</p>
          </div>
        )}

        {closingVisible && (
          <div
            className={`invite-closing-hero${
              videoPhaseDone ? " invite-closing-hero--after-video" : ""
            }`}
            aria-live="polite"
          >
            <p className="opening-line invite-hero-line">{invitation.invitationClosing}</p>
          </div>
        )}

        {needsTap && !videoPhaseDone && (
          <button
            type="button"
            className="tap-to-play"
            onClick={() => {
              setNeedsTap(false)
              scheduleCeremonyText()
              sequenceRef.current?.playFromStart()
            }}
          >
            اضغط لتشغيل الدعوة
          </button>
        )}

        <div
          ref={invitationScreenRef}
          className={`invitation-screen${videoPhaseDone ? " invitation-screen--after-video" : ""}`}
        >
          <button
            ref={detailsBtnRef}
            type="button"
            className="details-btn"
            data-scene
            onClick={() => setShowDetails(true)}
          >
            تفاصيل الحفل
          </button>
        </div>

        <DetailsPanel visible={showDetails} onClose={() => setShowDetails(false)} />
      </div>
    </>
  )
}

function Controls({
  onToggleMute,
  muted,
  musicAvailable,
  onReplay,
  showDetails,
}: {
  onToggleMute: () => void
  muted: boolean
  musicAvailable: boolean
  onReplay: () => void
  showDetails: boolean
}) {
  return (
    <div className="controls">
      {musicAvailable && (
        <button type="button" onClick={onToggleMute}>
          {muted ? invitation.ui.unmute : invitation.ui.mute}
        </button>
      )}
      {showDetails && (
        <button type="button" onClick={onReplay}>
          {invitation.ui.replay}
        </button>
      )}
    </div>
  )
}

function DetailsPanel({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { event, groomName, brideName, detailsBackground } = invitation
  return (
    <div
      className={`details-panel${visible ? " visible" : ""}`}
      role="dialog"
      aria-hidden={!visible}
    >
      <div
        className="details-panel-bg"
        style={{ backgroundImage: `url(${detailsBackground})` }}
        aria-hidden="true"
      />
      <button type="button" className="details-close" onClick={onClose} aria-label="إغلاق">
        ×
      </button>
      <div className="details-card">
        <p className="details-ornament" aria-hidden="true">
          ✿ · ❀ · ✿
        </p>
        <h2>
          {groomName} و{brideName}
        </h2>
        <p className="subtitle">حفل الخطوبة</p>
        <dl>
          <dt>التاريخ الهجري</dt>
          <dd>{event.hijriDate}</dd>
          <dt>التاريخ الميلادي</dt>
          <dd>{event.gregorianDate}</dd>
          <dt>الوقت</dt>
          <dd>{event.time}</dd>
          <dt>المكان</dt>
          <dd>
            {event.venue}
            <br />
            {event.city}
          </dd>
        </dl>
        <a className="map-btn" href={event.mapUrl} target="_blank" rel="noreferrer">
          {event.mapLabel}
        </a>
      </div>
    </div>
  )
}