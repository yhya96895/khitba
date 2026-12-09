import { Howl } from "howler"
import { useCallback, useEffect, useRef } from "react"
import { invitation } from "../content/invitation.ar"

type PlayOptions = {
  restart?: boolean
}

export function useCeremonyMusic() {
  const howlRef = useRef<Howl | null>(null)
  const pendingPlayRef = useRef(true)
  const pendingRestartRef = useRef(false)
  const wantsPlaybackRef = useRef(true)

  const startSec = invitation.ceremonyAudioStartSec

  const beginPlayback = useCallback(
    (howl: Howl): boolean => {
      const soundId = howl.play()
      if (soundId === undefined) return false

      howl.once(
        "play",
        () => {
          howl.seek(startSec, soundId)
        },
        soundId,
      )
      return true
    },
    [startSec],
  )

  const tryPlay = useCallback(
    (options?: PlayOptions) => {
      const restart = options?.restart ?? false
      wantsPlaybackRef.current = true
      pendingPlayRef.current = true
      pendingRestartRef.current = restart

      const howl = howlRef.current
      if (!howl || howl.state() !== "loaded") return

      if (howl.playing() && !restart) return

      if (restart) howl.stop()

      if (!beginPlayback(howl)) {
        pendingPlayRef.current = true
      }
    },
    [beginPlayback],
  )

  useEffect(() => {
    wantsPlaybackRef.current = true
    pendingPlayRef.current = true
    pendingRestartRef.current = false

    const howl = new Howl({
      src: [invitation.ceremonyAudio],
      loop: false,
      volume: 0.55,
      html5: true,
      preload: true,
      onload: () => {
        if (pendingPlayRef.current) {
          if (pendingRestartRef.current) howl.stop()
          if (!beginPlayback(howl)) pendingPlayRef.current = true
        }
      },
      onloaderror: () => {
        pendingPlayRef.current = false
      },
      onplayerror: () => {
        pendingPlayRef.current = true
      },
    })
    howlRef.current = howl

    return () => {
      howl.unload()
    }
  }, [beginPlayback, startSec])

  useEffect(() => {
    const unlockOnGesture = () => {
      if (!wantsPlaybackRef.current) return
      const howl = howlRef.current
      if (!howl) return
      if (howl.state() !== "loaded") {
        pendingPlayRef.current = true
        return
      }
      if (howl.playing()) return
      if (!pendingPlayRef.current) return
      if (!beginPlayback(howl)) pendingPlayRef.current = true
    }

    document.addEventListener("pointerdown", unlockOnGesture, { passive: true })
    return () => document.removeEventListener("pointerdown", unlockOnGesture)
  }, [beginPlayback])

  const play = useCallback((options?: PlayOptions) => tryPlay(options), [tryPlay])

  const stop = useCallback(() => {
    wantsPlaybackRef.current = false
    pendingPlayRef.current = false
    howlRef.current?.stop()
  }, [])

  return { play, stop }
}