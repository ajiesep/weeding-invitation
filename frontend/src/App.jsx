import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dateValue));
}

function useCountdown(targetDate) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    if (!targetDate) {
      return;
    }

    const tick = () => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();
      const distance = target - now;

      if (distance <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((distance / (1000 * 60)) % 60),
        seconds: Math.floor((distance / 1000) % 60),
      });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return timeLeft;
}

function formatMonth(dateValue) {
  return new Intl.DateTimeFormat("id-ID", { month: "short" }).format(
    new Date(dateValue),
  );
}

function useSectionMotion(trigger) {
  useEffect(() => {
    const items = document.querySelectorAll("[data-motion]");
    if (items.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      { threshold: 0.22 },
    );

    items.forEach((item) => {
      item.classList.add("motion-ready");
      observer.observe(item);
    });
    return () => observer.disconnect();
  }, [trigger]);
}

function App() {
  const invitationRef = useRef(null);
  const audioRef = useRef(null);
  const [invitationData, setInvitationData] = useState(null);
  const [recentRsvps, setRecentRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [isInvitationOpen, setIsInvitationOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [formState, setFormState] = useState({
    guestName: "",
    attendance: "hadir",
    totalGuest: 1,
    message: "",
  });
  const [successMessage, setSuccessMessage] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);

  const giftAccounts = [
    {
      bank: "Bank BCA",
      logo: "🏦",
      accountName: "Sarah Amalia",
      accountNumber: "123456",
    },
    {
      bank: "Bank OCBC",
      logo: "🏦",
      accountName: "Faizal Aditya",
      accountNumber: "432167",
    },
  ];

  function handleCopyAccount(accountNumber, index) {
    navigator.clipboard.writeText(accountNumber);
    setCopiedIndex(index);
    window.setTimeout(() => setCopiedIndex(null), 2000);
  }

  const guestNameFromUrl = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const rawName =
      params.get("to") || params.get("guest") || params.get("nama") || "";
    return rawName.trim();
  }, []);

  const inviteeName = guestNameFromUrl || "Tamu Undangan";

  const countdown = useCountdown(invitationData?.invitation?.event_date);
  useSectionMotion(Boolean(invitationData));

  async function loadData() {
    try {
      setLoading(true);
      const [invitationRes, rsvpRes] = await Promise.all([
        fetch(`${API_BASE_URL}/invitation`),
        fetch(`${API_BASE_URL}/rsvps?limit=6`),
      ]);

      if (!invitationRes.ok) {
        throw new Error("Gagal mengambil data undangan");
      }

      const invitationJson = await invitationRes.json();
      setInvitationData(invitationJson);

      if (rsvpRes.ok) {
        const rsvpJson = await rsvpRes.json();
        setRecentRsvps(rsvpJson);
      }

      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!guestNameFromUrl) {
      return;
    }

    setFormState((prev) => ({ ...prev, guestName: guestNameFromUrl }));
  }, [guestNameFromUrl]);

  useEffect(() => {
    if (!isInvitationOpen || !audioRef.current) {
      return;
    }

    audioRef.current.currentTime = 0;
    audioRef.current.play().catch((err) => {
      console.log("Audio playback failed:", err);
    });
  }, [isInvitationOpen]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    setSuccessMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/rsvp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengirim RSVP");
      }

      setSuccessMessage("Terima kasih, konfirmasi kehadiran berhasil dikirim.");
      setFormState((prev) => ({ ...prev, message: "" }));
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function handleOpenInvitation() {
    setIsInvitationOpen(true);
    window.setTimeout(() => {
      invitationRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }, 80);
  }

  function handleGalleryPrev() {
    setGalleryIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  }

  function handleGalleryNext() {
    setGalleryIndex((prev) => (prev + 1) % gallery.length);
  }

  function handleGalleryClick(index) {
    setGalleryIndex(index);
  }

  if (loading) {
    return <main className="state-screen">Memuat undangan...</main>;
  }

  if (error && !invitationData) {
    return <main className="state-screen">{error}</main>;
  }

  const invitation = invitationData?.invitation;
  const gallery = invitationData?.gallery || [];
  const stats = invitationData?.stats || { total_rsvp: 0, total_attending: 0 };
  const heroBackground =
    gallery[0]?.image_url ||
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=80";
  const secondBackground = gallery[1]?.image_url || heroBackground;
  const thirdBackground = gallery[2]?.image_url || heroBackground;
  const eventDate = new Date(invitation.event_date);
  const eventDay = eventDate.getDate();
  const eventYear = eventDate.getFullYear();
  const eventMonth = formatMonth(invitation.event_date);

  if (!isInvitationOpen) {
    return (
      <>
        <audio
          ref={audioRef}
          src="/Paramore_-_The_Only_Exception_Instrumental_(mp3.pm).mp3"
          type="audio/mpeg"
          preload="auto"
          loop
        ></audio>
        <main
          className="cover-screen"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(4, 11, 20, 0.16), rgba(1, 4, 8, 0.86)), url(${heroBackground})`,
          }}
        >
          <div className="cover-content" data-motion>
            <p className="motion-line">Wedding Invitation</p>
            <h1 className="display-name motion-line">
              {invitation.bride_name} & {invitation.groom_name}
            </h1>
            <p className="motion-line">{formatDate(invitation.event_date)}</p>
            <p className="guest-pill motion-line">To: {inviteeName}</p>
            <button
              className="open-invitation-btn motion-line"
              onClick={handleOpenInvitation}
            >
              Open Invitation
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <audio
        ref={audioRef}
        src="/Paramore_-_The_Only_Exception_Instrumental_(mp3.pm).mp3"
        type="audio/mpeg"
        preload="auto"
        loop
      ></audio>
      <main className="invitation-shell" ref={invitationRef}>
        <section
          className="snap-section hero"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(4, 11, 20, 0.28), rgba(1, 4, 8, 0.86)), url(${heroBackground})`,
          }}
        >
          <div className="section-overlay" data-motion>
            <p className="motion-line">Wedding Invitation</p>
            <h1 className="display-name motion-line">
              {invitation.bride_name} & {invitation.groom_name}
            </h1>
            <p className="motion-line">{formatDate(invitation.event_date)}</p>
            <p className="guest-pill motion-line">To: {inviteeName}</p>
          </div>
        </section>

        <section
          className="snap-section countdown"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(6, 14, 23, 0.1), rgba(1, 4, 8, 0.9)), url(${secondBackground})`,
          }}
        >
          <div className="section-overlay" data-motion>
            <p className="motion-line">The Wedding Of</p>
            <h2 className="display-name motion-line">
              {invitation.bride_name} & {invitation.groom_name}
            </h2>
            <div className="count-boxes motion-line">
              <article>
                <strong>{countdown.days}</strong>
                <span>Days</span>
              </article>
              <article>
                <strong>{countdown.hours}</strong>
                <span>Hr</span>
              </article>
              <article>
                <strong>{countdown.minutes}</strong>
                <span>Min</span>
              </article>
              <article>
                <strong>{countdown.seconds}</strong>
                <span>Sec</span>
              </article>
            </div>
          </div>
        </section>

        <section
          className="snap-section quote"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(6, 14, 23, 0.24), rgba(1, 4, 8, 0.9)), url(${thirdBackground})`,
          }}
        >
          <div className="section-overlay narrow" data-motion>
            <p className="arabic motion-line">
              وَمِنْ كُلِّ شَيْءٍ خَلَقْنَا زَوْجَيْنِ لَعَلَّكُمْ تَذَكَّرُونَ
            </p>
            <p className="motion-line">
              Dan segala sesuatu Kami ciptakan berpasang-pasangan supaya kamu
              mengingat kebesaran Allah.
            </p>
            <p className="motion-line">Adz Dzariyat: 49</p>
          </div>
        </section>

        <section
          className="snap-section event"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(5, 13, 21, 0.18), rgba(1, 4, 8, 0.9)), url(${heroBackground})`,
          }}
        >
          <div className="section-overlay wide" data-motion>
            <h2 className="motion-line">Event</h2>
            <p className="motion-line">
              Kami mengundang Anda untuk hadir pada acara pernikahan kami:
            </p>
            <article className="event-card motion-line">
              <h3>Akad Nikah</h3>
              <div className="calendar-strip">
                <span>{eventMonth}</span>
                <strong>{eventDay}</strong>
                <span>{eventYear}</span>
              </div>
              <p>{invitation.akad_time}</p>
              <p className="venue">{invitation.venue_name}</p>
              <p>{invitation.venue_address}</p>
            </article>
            <article className="event-card motion-line">
              <h3>Wedding Reception</h3>
              <div className="calendar-strip">
                <span>{eventMonth}</span>
                <strong>{eventDay}</strong>
                <span>{eventYear}</span>
              </div>
              <p>{invitation.reception_time}</p>
              <p className="venue">{invitation.venue_name}</p>
              <p>{invitation.venue_address}</p>
            </article>
            <a
              className="pill-button motion-line"
              href={invitation.map_url}
              target="_blank"
              rel="noreferrer"
            >
              Map Navigation
            </a>
          </div>
        </section>

        <section
          className="snap-section story"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(5, 12, 21, 0.16), rgba(1, 4, 8, 0.88)), url(${secondBackground})`,
          }}
        >
          <div className="section-overlay wide" data-motion>
            <h2 className="motion-line">Love Story</h2>
            <div className="timeline">
              <article className="timeline-item motion-line">
                <h3>When We First Met</h3>
                <p>{invitation.story}</p>
              </article>
              <article className="timeline-item motion-line">
                <h3>We Grew Together</h3>
                <p>
                  Dari obrolan sederhana hingga perjalanan panjang, kami belajar
                  saling mendukung dalam setiap fase kehidupan.
                </p>
              </article>
              <article className="timeline-item motion-line">
                <h3>A Promise Of Forever</h3>
                <p>
                  Kini kami melangkah ke fase baru, menuliskan kisah bersama
                  sebagai pasangan seumur hidup.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section
          className="snap-section gallery"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(5, 12, 21, 0.18), rgba(1, 4, 8, 0.86)), url(${thirdBackground})`,
          }}
        >
          <div className="section-overlay wide" data-motion>
            <h2 className="motion-line">Gallery</h2>
            <div className="thumb-row motion-line">
              {gallery.map((item, index) => (
                <img
                  className={galleryIndex === index ? "active" : ""}
                  onClick={() => handleGalleryClick(index)}
                  key={item.image_url + index}
                  src={item.image_url}
                  alt={item.caption || "Gallery"}
                  style={{ cursor: "pointer" }}
                />
              ))}
            </div>
            <div
              className="featured-gallery motion-line"
              onTouchEnd={(e) => {
                const startX = e.changedTouches?.[0]?.clientX;
                const endX =
                  e.changedTouches?.[e.changedTouches.length - 1]?.clientX;
                if (startX && endX && startX - endX > 50) handleGalleryNext();
                else if (startX && endX && endX - startX > 50)
                  handleGalleryPrev();
              }}
            >
              <img
                src={gallery[galleryIndex]?.image_url || heroBackground}
                alt="Featured wedding moment"
              />
              {gallery.length > 0 && (
                <>
                  <button
                    className="gallery-btn prev"
                    onClick={handleGalleryPrev}
                    aria-label="Previous"
                  >
                    ‹
                  </button>
                  <button
                    className="gallery-btn next"
                    onClick={handleGalleryNext}
                    aria-label="Next"
                  >
                    ›
                  </button>
                  <div className="gallery-counter">
                    {galleryIndex + 1} / {gallery.length}
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        <section
          className="snap-section rsvp"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(5, 12, 21, 0.2), rgba(1, 4, 8, 0.88)), url(${heroBackground})`,
          }}
        >
          <div className="section-overlay wide" data-motion>
            <h2 className="motion-line">RSVP</h2>
            <p className="stats motion-line">
              {stats.total_rsvp} konfirmasi masuk, {stats.total_attending} tamu
              menyatakan hadir.
            </p>
            <form onSubmit={handleSubmit} className="rsvp-form motion-line">
              <input
                required
                value={formState.guestName}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    guestName: event.target.value,
                  }))
                }
                placeholder="Nama Anda"
              />
              <div className="form-grid">
                <select
                  value={formState.attendance}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      attendance: event.target.value,
                    }))
                  }
                >
                  <option value="hadir">Hadir</option>
                  <option value="tidak_hadir">Tidak Hadir</option>
                </select>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formState.totalGuest}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      totalGuest: Number(event.target.value) || 1,
                    }))
                  }
                  placeholder="Jumlah tamu"
                />
              </div>
              <textarea
                rows="4"
                value={formState.message}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    message: event.target.value,
                  }))
                }
                placeholder="Tulis ucapan dan doa terbaik"
              />
              <button type="submit" disabled={sending}>
                {sending ? "Mengirim..." : "Confirm your Attendance"}
              </button>
              {successMessage ? (
                <p className="success-text">{successMessage}</p>
              ) : null}
              {error ? <p className="error-text">{error}</p> : null}
            </form>

            <div className="wishes-list motion-line">
              {recentRsvps.slice(0, 3).map((rsvp, index) => (
                <article key={`${rsvp.guest_name}-${index}`}>
                  <p className="wish-name">{rsvp.guest_name}</p>
                  <p className="wish-message">
                    {rsvp.message || "Selamat menempuh hidup baru."}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          className="snap-section gift"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(5, 12, 21, 0.2), rgba(1, 4, 8, 0.88)), url(${heroBackground})`,
          }}
        >
          <div className="section-overlay wide" data-motion>
            <h2 className="motion-line">Gift</h2>
            <p className="motion-line">
              Your blessings are a meaningful gift for the couple. However, if
              giving is your expression of love, you may use the following
              feature
            </p>
            <div className="gift-cards-grid motion-line">
              {giftAccounts.map((account, index) => (
                <div key={index} className="gift-card">
                  <p className="gift-logo" style={{ fontSize: "2.2rem" }}>
                    {account.logo}
                  </p>
                  <p className="gift-bank-name">{account.bank}</p>
                  <p className="gift-label">Account Name</p>
                  <p className="gift-value">{account.accountName}</p>
                  <p className="gift-label">Account Number</p>
                  <div className="gift-account-row">
                    <p className="gift-value">{account.accountNumber}</p>
                    <button
                      className="gift-copy-btn"
                      onClick={() =>
                        handleCopyAccount(account.accountNumber, index)
                      }
                      title="Copy account number"
                    >
                      {copiedIndex === index ? "✓" : "📋"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          className="snap-section closing"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(5, 12, 21, 0.22), rgba(1, 4, 8, 0.92)), url(${secondBackground})`,
          }}
        >
          <div className="section-overlay" data-motion>
            <h2 className="motion-line">Thank You</h2>
            <p className="motion-line">
              Terima kasih atas doa dan kehadiran Anda.
            </p>
            <p className="closing-name motion-line">
              {invitation.bride_name} & {invitation.groom_name}
            </p>
          </div>
        </section>
      </main>
    </>
  );
}

export default App;
