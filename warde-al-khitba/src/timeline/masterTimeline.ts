import gsap from "gsap"

export type StageRefs = {
  invitationScreen: HTMLElement | null
  inviteExtras: HTMLElement[]
  onSequenceVideoStart: () => void
  onInvitationReveal: () => void
}

function revealAfterVideosUi(tl: gsap.core.Timeline, refs: StageRefs, at: string | number) {
  tl.call(() => refs.onInvitationReveal(), [], at)
  if (refs.invitationScreen) {
    tl.set(refs.invitationScreen, { pointerEvents: "auto" }, at)
  }
  if (refs.inviteExtras.length) {
    tl.fromTo(
      refs.inviteExtras,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power2.out" },
      at,
    )
  }
}

export function buildMasterTimeline(refs: StageRefs, reducedMotion: boolean) {
  const tl = gsap.timeline({ paused: true })

  if (reducedMotion) {
    tl.add(() => showEverything(refs))
    return tl
  }

  if (refs.invitationScreen) {
    tl.set(refs.invitationScreen, { pointerEvents: "none" }, 0)
  }
  tl.call(() => refs.onSequenceVideoStart(), [], 0.05)
  return tl
}

export function revealAfterVideos(refs: StageRefs) {
  const tl = gsap.timeline()
  revealAfterVideosUi(tl, refs, 0)
  return tl
}

function showEverything(refs: StageRefs) {
  refs.onInvitationReveal()
  if (refs.invitationScreen) {
    gsap.set(refs.invitationScreen, { pointerEvents: "auto" })
  }
  refs.inviteExtras.forEach((el) => {
    if (el) gsap.set(el, { opacity: 1, y: 0 })
  })
}

export function onVideosComplete(refs: StageRefs, tlRef: { current: gsap.core.Timeline | null }) {
  tlRef.current?.kill()
  tlRef.current = revealAfterVideos(refs)
}