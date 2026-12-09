import { Howl } from "howler"
import { useCallback, useEffect, useRef, useState } from "react"
import { invitation } from "../content/invitation.ar"

type PlayOptions = {
  restart?: boolean
}

export function useCeremonyMusic() {
  const howlRef = useRef<Howl | null>(null)
  const pendingPlayRef = useRef(false)
  const pendingRestartRef = useRef(false)
  const [musicAvailable, setMusicAvailable] = useState(false)

  const startSec = invitation.ceremonyAudioStartSec

  const beginPlayback = useCallback(
    (howl: Howl) => {
      const soundId = howl.play()
      if (soundId === undefined) return

      howl.once(
        "play",
        () => {
          howl.seek(startSec, soundId)
        },
        soundId,
      )
    },
    [startSec],
  )

  useEffect(() => {
    pendingPlayRef.current = false
    pendingRestartRef.current = false
    const howl = new Howl({
      src: [invitation.ceremonyAudio],
      loop: false,
      volume: 0.55,
      html5: true,
      preload: true,
      onload: () => {
        setMusicAvailable(true)
        if (pendingPlayRef.current) {
          if (pendingRestartRef.current) howl.stop()
          beginPlayback(howl)
        }
      },
      onloaderror: () => setMusicAvailable(false),
    })
    howlRef.current = howl
    return () => {
      howl.unload()
    }
  }, [beginPlayback, startSec])

  const play = useCallback(
    (options?: PlayOptions) => {
      const restart = options?.restart ?? false
      pendingPlayRef.current = true
      pendingRestartRef.current = restart
      const howl = howlRef.current
      if (!howl || howl.state() !== "loaded") return
      if (howl.playing() && !restart) return
      if (restart) howl.stop()
      beginPlayback(howl)
    },
    [beginPlayback],
  )

  return { play, musicAvailable }
}