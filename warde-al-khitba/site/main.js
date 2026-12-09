(() => {
  const C = window.INVITATION
  const $ = (id) => document.getElementById(id)

  const videoA = $("video-a")
  const videoB = $("video-b")
  let activeVideo = videoA
  let standbyVideo = videoB
  let ceremonyAudio = null
  let ceremonyTimers = []
  let videosRunning = false
  let audioStarted = false

  function isMobile() {
    return (
      window.matchMedia("(pointer: coarse)").matches ||
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
    )
  }

  function show(el) {
    el.classList.remove("is-hidden")
  }

  function hide(el) {
    el.classList.add("is-hidden")
  }

  async function playVideoWithRetries(video) {
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        await video.play()
        return
      } catch {
        await new Promise((r) => setTimeout(r, 180))
      }
    }
    await new Promise((resolve) => {
      const unlock = () => {
        document.removeEventListener("touchstart", unlock, true)
        resolve()
      }
      document.addEventListener("touchstart", unlock, { once: true, passive: true, capture: true })
    })
    await video.play()
  }

  function clearCeremonyTimers() {
    ceremonyTimers.forEach((id) => clearTimeout(id))
    ceremonyTimers = []
  }

  function fillCopy() {
    document.title = C.siteName
    $("text-opening").textContent = C.opening
    $("text-verse").textContent = C.verse
    $("text-invite").textContent = C.invitationLine
    $("text-closing").textContent = C.invitationClosing
    $("text-groom").textContent = C.groomName
    $("text-bride").textContent = C.brideName
    $("replay-btn").textContent = C.ui.replay
    $("details-btn").textContent = C.ui.detailsBtn
    $("details-title").textContent = `${C.groomName} و${C.brideName}`
    const detailsBg = `url("${C.detailsBackground}")`
    document.documentElement.style.setProperty("--stage-bg-image", detailsBg)
    $("details-bg").style.backgroundImage = detailsBg
    $("details-panel").style.backgroundImage = detailsBg
    $("stage-garden").style.backgroundImage = detailsBg
    const preloadGarden = new Image()
    preloadGarden.src = C.detailsBackground
    $("ev-hijri").textContent = C.event.hijriDate
    $("ev-gregorian").textContent = C.event.gregorianDate
    $("ev-time").textContent = C.event.time
    $("ev-venue").innerHTML = `${C.event.venue}<br />${C.event.city}`
    const map = $("ev-map")
    map.href = C.event.mapUrl
    map.textContent = C.event.mapLabel
  }

  function waitCanPlay(video) {
    return new Promise((resolve, reject) => {
      if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
        resolve()
        return
      }
      const onReady = () => {
        cleanup()
        resolve()
      }
      const onError = () => {
        cleanup()
        reject(new Error("video error"))
      }
      const cleanup = () => {
        video.removeEventListener("canplay", onReady)
        video.removeEventListener("error", onError)
      }
      video.addEventListener("canplay", onReady, { once: true })
      video.addEventListener("error", onError, { once: true })
    })
  }

  async function seekVideo(video, startSec) {
    video.pause()
    video.currentTime = startSec
    await new Promise((resolve) => {
      if (Math.abs(video.currentTime - startSec) < 0.1) resolve()
      else video.addEventListener("seeked", () => resolve(), { once: true })
    })
  }

  async function loadVideoToTime(video, src, startSec) {
    const resolved = new URL(src, location.href).href
    if (video.src !== resolved) {
      video.src = src
      video.load()
    }
    await waitCanPlay(video)
    await seekVideo(video, startSec)
  }

  function prefetchClip(video, src, startSec) {
    void loadVideoToTime(video, src, startSec).catch(() => {})
  }

  async function crossfadeTo(src, startSec) {
    const incoming = standbyVideo
    const outgoing = activeVideo

    await loadVideoToTime(incoming, src, startSec)
    await incoming.play()

    incoming.classList.add("sequence-video--active")
    outgoing.classList.remove("sequence-video--active")
    outgoing.pause()

    activeVideo = incoming
    standbyVideo = outgoing
  }

  function waitUntil(video, endSec, useEnded) {
    return new Promise((resolve) => {
      if (useEnded) {
        video.addEventListener("ended", () => resolve(), { once: true })
        return
      }
      const tick = () => {
        if (video.currentTime >= endSec) {
          video.pause()
          video.removeEventListener("timeupdate", tick)
          resolve()
        }
      }
      video.addEventListener("timeupdate", tick)
    })
  }

  async function runVideoSequence() {
    if (videosRunning) return
    videosRunning = true
    const { first, second, third, secondEndSec, thirdStartSec, thirdEndSec } = C.videos

    try {
      activeVideo = videoA
      standbyVideo = videoB
      activeVideo.classList.add("sequence-video--active")
      standbyVideo.classList.remove("sequence-video--active")

      await loadVideoToTime(activeVideo, first, 0)
      prefetchClip(standbyVideo, second, 0)
      await playVideoWithRetries(activeVideo)

      await waitUntil(activeVideo, 0, true)
      await crossfadeTo(second, 0)

      prefetchClip(standbyVideo, third, thirdStartSec)
      await waitUntil(activeVideo, secondEndSec, false)
      await crossfadeTo(third, thirdStartSec)
      await waitUntil(activeVideo, thirdEndSec, false)
    } catch {
      /* still show details if a clip fails */
    } finally {
      videosRunning = false
      onVideosComplete()
    }
  }

  function startAudio(restart) {
    if (!ceremonyAudio) {
      ceremonyAudio = new Audio(C.audio)
      ceremonyAudio.preload = "auto"
    }
    if (restart) ceremonyAudio.pause()
    ceremonyAudio.currentTime = C.audioStartSec
    const playAttempt = ceremonyAudio.play()
    if (playAttempt && typeof playAttempt.then === "function") {
      playAttempt
        .then(() => {
          audioStarted = true
        })
        .catch(() => {})
    } else {
      audioStarted = true
    }
  }

  /** iPhone requires play() inside the touch handler — call this from events only. */
  function startAudioFromUserGesture() {
    if (audioStarted && ceremonyAudio && !ceremonyAudio.paused) return
    startAudio(true)
  }

  function bindMobileAudioUnlock() {
    const unlock = () => {
      document.removeEventListener("touchstart", unlock, true)
      document.removeEventListener("touchend", unlock, true)
      document.removeEventListener("click", unlock, true)
      startAudioFromUserGesture()
    }
    document.addEventListener("touchstart", unlock, { capture: true, passive: true })
    document.addEventListener("touchend", unlock, { capture: true, passive: true })
    document.addEventListener("click", unlock, { capture: true })
  }

  function scheduleOpeningText() {
    clearCeremonyTimers()
    const opening = $("opening-script")
    const invite = $("invite-hero")
    const couple = $("couple-layer")
    const closing = $("invite-closing")
    const { openingTogetherMs, openingFadeMs, namesAfterInviteMs, closingAfterNamesMs } = C.timing

    hide(invite)
    hide(couple)
    hide(closing)
    show(opening)
    opening.classList.remove("opening-script--idle")

    const inviteAt = openingTogetherMs + openingFadeMs
    const namesAt = inviteAt + namesAfterInviteMs

    ceremonyTimers.push(
      setTimeout(() => opening.classList.add("opening-script--idle"), openingTogetherMs),
    )
    ceremonyTimers.push(
      setTimeout(() => {
        hide(opening)
        show(invite)
      }, inviteAt),
    )
    ceremonyTimers.push(setTimeout(() => show(couple), namesAt))
    ceremonyTimers.push(
      setTimeout(() => show(closing), namesAt + closingAfterNamesMs),
    )
  }

  function onVideosComplete() {
    $("invitation-screen").classList.add("invitation-screen--after-video")
    $("invite-hero").classList.add("invite-hero--after-video")
    $("invite-closing").classList.add("invite-closing-hero--after-video")
    show($("details-btn"))
    show($("replay-bar"))
  }

  function resetUi() {
    videosRunning = false
    audioStarted = false
    clearCeremonyTimers()
    $("invitation-screen").classList.remove("invitation-screen--after-video")
    $("invite-hero").classList.remove("invite-hero--after-video")
    $("invite-closing").classList.remove("invite-closing-hero--after-video")
    hide($("opening-script"))
    hide($("invite-hero"))
    hide($("couple-layer"))
    hide($("invite-closing"))
    hide($("details-btn"))
    hide($("replay-bar"))
    closeDetails()
    activeVideo.pause()
    standbyVideo.pause()
  }

  function beginCeremony(restart, options = { withAudio: true }) {
    if (options.withAudio) startAudio(restart)
    scheduleOpeningText()
    void runVideoSequence()
  }

  function openDetails() {
    const panel = $("details-panel")
    panel.classList.add("visible")
    panel.setAttribute("aria-hidden", "false")
  }

  function closeDetails() {
    const panel = $("details-panel")
    panel.classList.remove("visible")
    panel.setAttribute("aria-hidden", "true")
  }

  function init() {
    fillCopy()
    const mobile = isMobile()

    if (mobile) {
      document.documentElement.classList.add("is-mobile")
      bindMobileAudioUnlock()
    }

    const stage = document.querySelector(".stage")
    if (stage) {
      stage.addEventListener(
        "touchstart",
        () => {
          startAudioFromUserGesture()
        },
        { passive: true, capture: true },
      )
    }

    $("replay-btn").addEventListener("click", () => {
      resetUi()
      beginCeremony(true, { withAudio: true })
    })

    $("details-btn").addEventListener("click", () => {
      startAudioFromUserGesture()
      openDetails()
    })

    $("details-close").addEventListener("click", closeDetails)

    if (mobile) {
      beginCeremony(false, { withAudio: false })
    } else {
      beginCeremony(false, { withAudio: true })
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init)
  } else {
    init()
  }
})()