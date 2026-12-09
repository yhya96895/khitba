import { Howl } from "howler"
import { useCallback, useEffect, useRef, useState } from "react"
import { invitation } from "../content/invitation.ar"

export function useCeremonyMusic() {
  const howlRef = useRef<Howl | null>(null)
  const pendingPlayRef = useRef(false)
  const [muted, setMuted] = useState(false)
  const [musicAvailable, setMusicAvailable] = useState(false)

  const startSec = invitation.ceremonyAudioStartSec

  const beginPlayback = useCallback(
    (howl: Howl) => {
      const soundId = howl.play()
      if (soundId === undefined) return

      const seekToStart = () => {
        howl.seek(startSec, soundId)
      }

      seekToStart()
      howl.once("play", seekToStart, soundId)
    },
    [startSec],
  )

  useEffect(() => {
    pendingPlayRef.current = false
    const howl = new Howl({
      src: [invitation.ceremonyAudio],
      loop: false,
      volume: 0.55,
      html5: true,
      preload: true,
      onload: () => {
        setMusicAvailable(true)
        if (pendingPlayRef.current) beginPlayback(howl)
      },
      onloaderror: () => setMusicAvailable(false),
      onend: () => beginPlayback(howl),
    })
    howlRef.current = howl
    return () => {
      howl.unload()
    }
  }, [beginPlayback, startSec])

  const play = useCallback(() => {
    pendingPlayRef.current = true
    const howl = howlRef.current
    if (!howl || howl.state() !== "loaded") return
    howl.stop()
    beginPlayback(howl)
  }, [beginPlayback])

  const toggleMute = useCallback(() => {
    const howl = howlRef.current
    setMuted((m) => {
      const next = !m
      howl?.mute(next)
      return next
    })
  }, [])

  return { play, toggleMute, muted, musicAvailable }
}