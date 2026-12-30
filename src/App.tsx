import { useEffect, useRef, useState } from "react";
import "./App.css";

const money = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const makeId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) =>
    n.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase()
    .match(/.{1,4}/g)!
    .join("-");
const logoFiles = import.meta.glob<string>(
  "./assets/bet-logos/*.{svg,png,jpg,jpeg,webp,avif,gif}",
  { eager: true, query: "?url", import: "default" },
);
const logos = Object.entries(logoFiles)
  .map(([path, url]) => ({
    path,
    url,
    name: path
      .split("/")
      .pop()!
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]/g, " "),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));
const teamLogoFiles = import.meta.glob<string>(
  "./assets/team-logos/*.{svg,png,jpg,jpeg,webp,avif,gif}",
  { eager: true, query: "?url", import: "default" },
);
const teamLogos = Object.entries(teamLogoFiles)
  .map(([path, url]) => ({
    path,
    url,
    name: path
      .split("/")
      .pop()!
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]/g, " "),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));
const today = () =>
  new Date()
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    .toUpperCase();

function App() {
  const phoneRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);
  const [downloadFormat, setDownloadFormat] = useState<"phone" | "receipt">(
    "phone",
  );
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 10000);
    return () => window.clearInterval(timer);
  }, []);
  const [away, setAway] = useState("Charlotte Hornets");
  const [home, setHome] = useState("Toronto Raptors");
  const [awayLogo, setAwayLogo] = useState(() => teamLogos[0]?.path ?? "");
  const [homeLogo, setHomeLogo] = useState(() => teamLogos[1]?.path ?? "");
  const [logo, setLogo] = useState(() => logos[0]?.path ?? "");
  const selectedLogo = logos.find((item) => item.path === logo);
  const [pick, setPick] = useState<"away" | "home">("away");
  const selectedTeamLogo = teamLogos.find(
    (item) => item.path === (pick === "away" ? awayLogo : homeLogo),
  );
  const [type, setType] = useState("Spread");
  const [line, setLine] = useState("+8.5");
  const [odds, setOdds] = useState("-109");
  const [wager, setWager] = useState("25000");
  const [battery, setBattery] = useState(52);
  const [customTime, setCustomTime] = useState("");
  const [location, setLocation] = useState("OH");
  const currentTime = `${String(clock.getHours()).padStart(2, "0")}:${String(clock.getMinutes()).padStart(2, "0")}`;
  const [hours, minutes] = (customTime || currentTime).split(":").map(Number);
  const displayTime = `${hours % 12 || 12}:${String(minutes).padStart(2, "0")}`;
  const [code, setCode] = useState(makeId);
  const [date, setDate] = useState(today);
  const amount = Math.max(0, Number(wager) || 0);
  const oddsNumber = Number(odds);
  const validOdds =
    Number.isFinite(oddsNumber) && (oddsNumber >= 100 || oddsNumber <= -100);
  const winnings = validOdds
    ? amount * (oddsNumber > 0 ? oddsNumber / 100 : 100 / Math.abs(oddsNumber))
    : 0;
  const payout = amount + winnings;
  const selection = `${pick === "away" ? away || "Away team" : home || "Home team"}${type === "Moneyline" || !line ? "" : ` ${line}`}`;
  const displayedOdds =
    validOdds && oddsNumber > 0 ? `+${oddsNumber}` : odds || "—";
  const newSlip = () => {
    setCode(makeId());
    setDate(today());
  };

  const download = async () => {
    const target =
      downloadFormat === "phone" ? phoneRef.current : receiptRef.current;
    if (!target || exporting) return;
    setExporting(true);
    setExportError("");
    try {
      await document.fonts.ready;
      const { toPng } = await import("html-to-image");
      const image = await toPng(target, {
        pixelRatio: 2,
        backgroundColor: downloadFormat === "phone" ? "#050605" : "#141414",
        preferredFontFormat: "woff2",
        waitForFonts: true,
        ...(downloadFormat === "receipt"
          ? {
              filter: (node: HTMLElement) => !node.classList?.contains("close"),
            }
          : {}),
      });
      const link = document.createElement("a");
      link.download = `sample-bet-slip-${downloadFormat}-${code}.png`;
      link.href = image;
      link.click();
    } catch {
      setExportError("Could not create the image. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="min-h-screen">
      <header className="flex h-[76px] items-center gap-[38px] border-b border-[#252a27] px-[5%] max-[480px]:h-16">
        <div className="brand">
          <span className="brand-mark">S</span>
          <span>
            SAMPLE<span className="brand-sub">SPORTSBOOK</span>
          </span>
        </div>
        <span className="top-note">
          <span className="live-dot" /> MOCKUP STUDIO
        </span>
        <button className="top-download" onClick={download}>
          ↓ <span>Download</span>
        </button>
      </header>
      <div className="mx-auto grid min-h-[calc(100vh-76px)] max-w-[1440px] grid-cols-[minmax(420px,1fr)_minmax(500px,1.15fr)] max-[900px]:grid-cols-1">
        <section className="editor" aria-labelledby="title">
          <div className="eyebrow">
            <span>THE DETAILS</span>
            <span className="eyebrow-line" />
          </div>
          <h1 id="title">
            Make your
            <br />
            <span>bet slip.</span>
          </h1>
          <p className="intro">
            Create a custom sample bet slip in seconds. Your preview updates as
            you type.
          </p>
          <div className="section-heading">
            <span>01</span>
            <h2>Matchup</h2>
            <div />
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            <label>
              Away team
              <input
                value={away}
                onChange={(e) => setAway(e.target.value)}
                placeholder="Away team"
              />
            </label>
            <label>
              Home team
              <input
                value={home}
                onChange={(e) => setHome(e.target.value)}
                placeholder="Home team"
              />
            </label>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label>
              Away team logo
              <select
                value={awayLogo}
                onChange={(e) => setAwayLogo(e.target.value)}
              >
                <option value="">No logo</option>
                {teamLogos.map((item) => (
                  <option key={item.path} value={item.path}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Home team logo
              <select
                value={homeLogo}
                onChange={(e) => setHomeLogo(e.target.value)}
              >
                <option value="">No logo</option>
                {teamLogos.map((item) => (
                  <option key={item.path} value={item.path}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-4 block">
            Sportsbook logo
            <div className="flex items-end gap-3">
              <select value={logo} onChange={(e) => setLogo(e.target.value)}>
                <option value="">No logo</option>
                {logos.map((item) => (
                  <option key={item.path} value={item.path}>
                    {item.name}
                  </option>
                ))}
              </select>
              {selectedLogo && (
                <img
                  className="h-[45px] w-[45px] shrink-0 rounded-full object-contain"
                  src={selectedLogo.url}
                  alt="Selected sportsbook logo"
                />
              )}
            </div>
          </label>
          <label className="field-label">Your pick</label>
          <div
            className="segmented mt-2 flex rounded-[7px] border border-[#303731] bg-[#171b18] p-1"
            role="group"
            aria-label="Your pick"
          >
            <button
              className={pick === "away" ? "active" : ""}
              onClick={() => setPick("away")}
            >
              Away
            </button>
            <button
              className={pick === "home" ? "active" : ""}
              onClick={() => setPick("home")}
            >
              Home
            </button>
          </div>
          <div className="section-heading">
            <span>02</span>
            <h2>Bet details</h2>
            <div />
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
            <label>
              Bet type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option>Spread</option>
                <option>Moneyline</option>
                <option>Total</option>
              </select>
            </label>
            <label>
              Line{" "}
              <span className="optional">
                {type === "Moneyline" ? "(not used)" : ""}
              </span>
              <input
                value={line}
                disabled={type === "Moneyline"}
                onChange={(e) => setLine(e.target.value)}
                placeholder="e.g. +8.5"
              />
            </label>
            <label>
              Odds <span className="optional">(American)</span>
              <input
                value={odds}
                onChange={(e) => setOdds(e.target.value)}
                inputMode="numeric"
                placeholder="-109"
                aria-invalid={!validOdds}
              />
            </label>
            <label>
              Amount wagered <span className="optional">($)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={wager}
                onChange={(e) => setWager(e.target.value)}
              />
            </label>
          </div>
          {!validOdds && (
            <p className="error">
              Enter American odds of +100 or greater, or -100 or less.
            </p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label>
              Phone time
              <input
                type="time"
                value={customTime || currentTime}
                onChange={(e) => setCustomTime(e.target.value)}
              />
            </label>
            <label>
              Battery percentage
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={battery}
                onChange={(e) =>
                  setBattery(
                    Math.max(
                      0,
                      Math.min(100, Math.round(Number(e.target.value) || 0)),
                    ),
                  )
                }
              />
            </label>
          </div>
          {customTime && (
            <button
              type="button"
              className="mt-2 text-xs text-[#7de7a8]"
              onClick={() => setCustomTime("")}
            >
              Use current time
            </button>
          )}
          <label className="mt-4 block">
            Location
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. OH"
            />
          </label>
          <div className="summary mt-5 grid grid-cols-2 rounded-[7px] border border-[#293a2e] bg-[#151c17] p-4">
            <div>
              <span>TO WIN</span>
              <strong>{money(winnings)}</strong>
            </div>
            <div>
              <span>TOTAL PAYOUT</span>
              <strong>{money(payout)}</strong>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <div>
              <span className="small-label">CREATED ON</span>
              <strong>{date}</strong>
            </div>
            <button className="new-id" onClick={newSlip}>
              ↻ &nbsp; New bet ID
            </button>
          </div>
          <label className="mt-6 block">
            Download format
            <select
              value={downloadFormat}
              onChange={(e) =>
                setDownloadFormat(e.target.value as "phone" | "receipt")
              }
            >
              <option value="phone">Full phone screenshot</option>
              <option value="receipt">Receipt only</option>
            </select>
          </label>
          <button className="download" onClick={download} disabled={exporting}>
            <span>↓</span> {exporting ? "Creating PNG…" : "Download PNG"}
          </button>
          {exportError && (
            <p className="error" role="alert">
              {exportError}
            </p>
          )}
          <p className="disclaimer">
            For illustrative purposes only. Not a real wager.
          </p>
        </section>
        <section className="preview-area" aria-label="Live bet slip preview">
          <div className="preview-top mx-auto mb-7 flex max-w-[480px] items-end justify-between max-[900px]:max-w-[440px]">
            <div>
              <span className="preview-kicker">YOUR CREATION</span>
              <h2>
                Live preview <span className="preview-live">● LIVE</span>
              </h2>
            </div>
            <span className="preview-caption">Updates in real time</span>
          </div>
          <div className="phone" ref={phoneRef}>
            <div
              className="relative flex h-[40px] items-center justify-between bg-[#050605] px-[27px] font-[Arial,sans-serif] text-white"
              aria-label={`Phone status: ${displayTime}, full signal, Wi-Fi, battery ${battery} percent`}
            >
              <div
                className="absolute left-1/2 top-1/2 h-[26px] w-[110px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.04] bg-black"
                aria-hidden="true"
              >
                <span className="absolute right-[10px] top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-[#111923]" />
              </div>
              <span className="ml-[5px] text-[14px] leading-none font-semibold tracking-[-0.3px]">
                {displayTime}
              </span>
              <div className="flex items-center gap-[6px]" aria-hidden="true">
                <svg
                  width="18"
                  height="13"
                  viewBox="0 0 18 13"
                  fill="currentColor"
                >
                  <rect x="0" y="9" width="3" height="4" rx="0.7" />
                  <rect x="5" y="6" width="3" height="7" rx="0.7" />
                  <rect x="10" y="3" width="3" height="10" rx="0.7" />
                  <rect x="15" y="0" width="3" height="13" rx="0.7" />
                </svg>
                <svg
                  width="17"
                  height="13"
                  viewBox="0 0 17 13"
                  fill="currentColor"
                >
                  <path d="M8.5 2.4c2.6 0 4.9 1 6.7 2.6l1.4-1.5A11.8 11.8 0 0 0 .4 3.5L1.8 5a9.6 9.6 0 0 1 6.7-2.6Zm0 3.3c1.7 0 3.2.6 4.4 1.8L14.3 6a8.1 8.1 0 0 0-11.6 0l1.4 1.5a6.1 6.1 0 0 1 4.4-1.8Zm0 3.4c.8 0 1.5.3 2.1.9L8.5 12l-2.1-2c.6-.6 1.3-.9 2.1-.9Z" />
                </svg>
                <div className="relative h-[13px] w-[27px] rounded-[4px] border border-white/60 p-px after:absolute after:-right-[3px] after:top-[3px] after:h-[5px] after:w-[2px] after:rounded-r-sm after:bg-white/50">
                  <div
                    className="h-full rounded-[2px] bg-white"
                    style={{ width: `${battery}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[8px] leading-none font-bold tracking-[-0.5px] text-white mix-blend-difference">
                    {battery}
                  </span>
                </div>
              </div>
            </div>
            <div className="phone-glow" />
            <div className="phone-content" ref={receiptRef}>
              <div className="close">×</div>
              <div className="placed">
                <svg
                  className="receipt-icon"
                  viewBox="0 0 30 36"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    fill="currentColor"
                    d="M0 0h30v36l-5-4-5 4-5-4-5 4-5-4-5 4V0Z"
                  />
                  <path
                    fill="#141414"
                    d="M6 7h11v3H6zm14 0h4v3h-4zM6 13h11v3H6zm14 0h4v3h-4zM6 19h11v3H6zm14 0h4v3h-4z"
                  />
                </svg>
                <h3>Straight Bet Placed</h3>
              </div>
              <div className="totals my-[19px] flex justify-between">
                <div>
                  <span>Total Cash Wagered</span>
                  <strong>{money(amount)}</strong>
                </div>
                <div>
                  <span>Total Payout</span>
                  <strong className="green">{money(payout)}</strong>
                </div>
              </div>
              <div className="overflow-hidden rounded-lg border border-[#333]">
                <div className="ticket-brand">
                  {selectedLogo ? (
                    <img
                      className="h-8 max-w-[110px] object-contain object-left"
                      src={selectedLogo.url}
                      alt="Sportsbook logo"
                    />
                  ) : (
                    <span />
                  )}
                  <span aria-label="Cup">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M7 3h10v2h3a1 1 0 0 1 1 1v2a5 5 0 0 1-4.6 4.98A5.02 5.02 0 0 1 13 16.9V19h4v2H7v-2h4v-2.1a5.02 5.02 0 0 1-3.4-3.92A5 5 0 0 1 3 8V6a1 1 0 0 1 1-1h3V3Zm0 4H5v1a3 3 0 0 0 2 2.83V7Zm10 3.83A3 3 0 0 0 19 8V7h-2v3.83Z" />
                    </svg>
                  </span>
                </div>
                <div className="ticket-body">
                  <div className="selection">
                    {selectedTeamLogo ? (
                      <img
                        className="h-[23px] w-[23px] shrink-0 rounded-full object-contain"
                        src={selectedTeamLogo.url}
                        alt=""
                      />
                    ) : (
                      <span className="team-badge">
                        {(pick === "away" ? away : home)
                          .slice(0, 3)
                          .toUpperCase() || "TM"}
                      </span>
                    )}
                    <strong>{selection}</strong>
                    <b>{displayedOdds}</b>
                    <span>⌃</span>
                  </div>
                  <p className="matchup">
                    {type} | {away || "Away team"} at {home || "Home team"} |{" "}
                    {date}
                  </p>
                  <div className="credits">
                    <strong>
                      Pending Credits <span>?</span>
                    </strong>
                    <p>See open bets for Reward and Tier Credits</p>
                    {selectedLogo && (
                      <div>
                        <img
                          className="h-6 max-w-[60px] object-contain"
                          src={selectedLogo.url}
                          alt="Sportsbook rewards logo"
                        />
                      </div>
                    )}
                  </div>
                  <div className="ticket-rows">
                    <div>
                      <strong>Odds:</strong>
                      <span>{displayedOdds}</span>
                    </div>
                    <div>
                      <strong>Cash Wagered:</strong>
                      <span>{money(amount)}</span>
                    </div>
                    <div>
                      <strong>To Win:</strong>
                      <span>{money(winnings)}</span>
                    </div>
                    <div className="pays">
                      <strong>Pays:</strong>
                      <b>{money(payout)}</b>
                    </div>
                  </div>
                </div>
                <div className="share-box">
                  <div className="share">
                    <svg
                      className="inline-block align-[-2px] mr-1"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M18 16a3 3 0 0 0-2.5 1.34l-6.2-3.6a3.1 3.1 0 0 0 0-3.48l6.2-3.6A3 3 0 1 0 14.5 5c0 .13 0 .25.02.37L8.1 9.1a3 3 0 1 0 0 5.8l6.42 3.73A3 3 0 1 0 18 16Z" />
                    </svg>
                    Share Bet
                  </div>
                </div>
                <div className="ticket-footer">
                  <span title={code}>▣ {code}</span>
                  <span>
                    {date}
                    {location.trim() && ` · ${location.trim()}`}
                  </span>
                </div>
              </div>
            </div>
            <div className="phone-bottom">
              <div>
                <strong>
                  Remember Wager:
                  <br />
                  {money(amount)}
                </strong>
                <span className="toggle" />
              </div>
              <div className="phone-actions mt-[17px] flex gap-[9px] text-center text-lg font-bold">
                <span>Reuse Selections</span>
                <span>Done</span>
              </div>
            </div>
          </div>
          <p className="preview-footnote">
            A little preview of the big moment.
          </p>
        </section>
      </div>
    </main>
  );
}
export default App;
