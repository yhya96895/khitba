import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react"

export type SequenceVideoPlayerHandle = {
  playFromStart: () => void
  stop: () => void
}

type ThirdClip = {
  src: string
  startSec: number
  endSec: number
}

type SequenceVideoPlayerProps = {
  firstSrc: string
  secondSrc: string
  secondClipEndSec: number
  thirdClip?: ThirdClip
  onSequenceComplete: () => void
  onPlayBlocked?: () => void
}

function playFromTime(el: HTMLVideoElement, startSec = 0): Promise<void> {
  return new Promise((resolve, reject) => {
    const start = () => {
      cleanup()
      el.currentTime = startSec
      void el.play().then(resolve).catch(reject)
    }
    const cleanup = () => {
      el.removeEventListener("loadeddata", start)
      el.removeEventListener("canplay", start)
    }
    if (el.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      start()
      return
    }
    el.addEventListener("canplay", start, { once: true })
    el.load()
  })
}

function loadSrc(el: HTMLVideoElement, src: string) {
  if (el.src !== new URL(src, window.location.href).href) {
    el.src = src
  }
  el.load()
}

export const SequenceVideoPlayer = forwardRef<SequenceVideoPlayerHandle, SequenceVideoPlayerProps>(
  function SequenceVideoPlayer(
    {
      firstSrc,
      secondSrc,
      secondClipEndSec,
      thirdClip,
      onSequenceComplete,
      onPlayBlocked,
    },
    ref,
  ) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const stepRef = useRef<"idle" | "first" | "second" | "third">("idle")
    const completedRef = useRef(false)
    const transitioningRef = useRef(false)

    const finish = useCallback(() => {
      if (completedRef.current) return
      completedRef.current = true
      onSequenceComplete()
    }, [onSequenceComplete])

    const fail = useCallback(() => {
      onPlayBlocked?.()
      finish()
    }, [onPlayBlocked, finish])

    const playFirst = useCallback(() => {
      const el = videoRef.current
      if (!el) return
      completedRef.current = false
      transitioningRef.current = false
      stepRef.current = "first"
      loadSrc(el, firstSrc)
      playFromTime(el, 0).catch(() => fail())
    }, [firstSrc, fail])

    const playSecond = useCallback(() => {
      const el = videoRef.current
      if (!el) return
      transitioningRef.current = false
      stepRef.current = "second"
      loadSrc(el, secondSrc)
      playFromTime(el, 0).catch(() => fail())
    }, [secondSrc, fail])

    const playThird = useCallback(() => {
      const el = videoRef.current
      if (!thirdClip || !el) {
        finish()
        return
      }
      transitioningRef.current = false
      stepRef.current = "third"
      loadSrc(el, thirdClip.src)
      playFromTime(el, thirdClip.startSec).catch(() => fail())
    }, [thirdClip, finish, fail])

    const afterSecond = useCallback(() => {
      if (transitioningRef.current) return
      transitioningRef.current = true
      if (thirdClip) playThird()
      else finish()
    }, [thirdClip, playThird, finish])

    useImperativeHandle(ref, () => ({
      playFromStart: playFirst,
      stop: () => {
        videoRef.current?.pause()
      },
    }))

    useEffect(() => {
      const el = videoRef.current
      if (!el) return

      const onEnded = () => {
        if (stepRef.current === "first") {
          playSecond()
        } else if (stepRef.current === "second") {
          afterSecond()
        } else if (stepRef.current === "third") {
          finish()
        }
      }

      const onTimeUpdate = () => {
        if (stepRef.current === "second" && el.currentTime >= secondClipEndSec) {
          el.pause()
          afterSecond()
          return
        }
        if (stepRef.current === "third" && thirdClip && el.currentTime >= thirdClip.endSec) {
          el.pause()
          finish()
        }
      }

      el.addEventListener("ended", onEnded)
      el.addEventListener("timeupdate", onTimeUpdate)
      return () => {
        el.removeEventListener("ended", onEnded)
        el.removeEventListener("timeupdate", onTimeUpdate)
      }
    }, [secondClipEndSec, thirdClip, playSecond, afterSecond, finish])

    return (
      <video
        ref={videoRef}
        className="sequence-video"
        playsInline
        muted
        autoPlay
        preload="auto"
        aria-label="مشهد الدعوة"
      />
    )
  },
)