import { Howl } from "howler"
import { useCallback, useEffect, useRef, useState } from "react"
import { invitation } from "../content/invitation.ar"

export function useCeremonyMusic() {
  const howlRef = useRef<Howl | null>(null)
  const [muted, setMuted] = useState(false)
  const [musicAvailable, setMusicAvailable] = useState(false)

  useEffect(() => {
    const howl = new Howl({
      src: [invitation.ceremonyAudio],
      loop: true,
      volume: 0.55,
      html5: true,
      onload: () => setMusicAvailable(true),
      onloaderror: () => setMusicAvailable(false),
    })
    howlRef.current = howl
    return () => {
      howl.unload()
    }
  }, [])

  const play = useCallback(() => {
    const howl = howlRef.current
    if (!howl || !musicAvailable) return
    if (!howl.playing()) howl.play()
  }, [musicAvailable])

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