// Hand-tuned line icons. Stroke follows currentColor so they theme with their parent.
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": true,
};

const make = (paths, vb = "0 0 24 24") =>
  function Icon({ size = 20, ...rest }) {
    return (
      <svg width={size} height={size} viewBox={vb} {...base} {...rest}>
        {paths}
      </svg>
    );
  };

export const IconBag = make(<>
  <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" />
  <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
</>);
export const IconUser = make(<>
  <circle cx="12" cy="8.5" r="3.6" />
  <path d="M4.8 20c1.6-3.3 4.4-5 7.2-5s5.6 1.7 7.2 5" />
</>);
export const IconArrowRight = make(<path d="M5 12h14M13 6l6 6-6 6" />);
export const IconArrowLeft = make(<path d="M19 12H5M11 6l-6 6 6 6" />);
export const IconArrowUpRight = make(<path d="M7 17 17 7M8 7h9v9" />);
export const IconPlus = make(<path d="M12 5v14M5 12h14" />);
export const IconMinus = make(<path d="M5 12h14" />);
export const IconCheck = make(<path d="m5 12.5 4.2 4.2L19 7" />);
export const IconClose = make(<path d="M6 6l12 12M18 6 6 18" />);
export const IconTrash = make(<>
  <path d="M4 7h16M10 11v6M14 11v6" />
  <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
</>);
export const IconEdit = make(<>
  <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
  <path d="m13.5 6.5 4 4" />
</>);
export const IconCopy = make(<>
  <rect x="9" y="9" width="11" height="11" rx="2.5" />
  <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
</>);
export const IconUpload = make(<>
  <path d="M12 15V4M7 9l5-5 5 5" />
  <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
</>);
export const IconStar = make(<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z" />);
export const IconLeaf = make(<>
  <path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" />
  <path d="M5 19c3-4 6-6.5 9.5-8.5" />
</>);
export const IconSparkle = make(<>
  <path d="M12 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5z" />
  <path d="M18.5 15.5c.3 1.7 1 2.4 2.5 2.7-1.5.3-2.2 1-2.5 2.7-.3-1.7-1-2.4-2.5-2.7 1.5-.3 2.2-1 2.5-2.7z" />
</>);
export const IconTruck = make(<>
  <path d="M3 6.5h10.5v9H3z" />
  <path d="M13.5 10h4l3 3.2v2.3h-7" />
  <circle cx="7" cy="17.5" r="1.8" />
  <circle cx="17" cy="17.5" r="1.8" />
</>);
export const IconWhisk = make(<>
  <path d="M14.5 9.5 21 3" />
  <path d="M14.8 9.2c-2.5-2.5-6.8-3.4-9-1.2s-1.3 6.5 1.2 9 6.8 3.4 9 1.2 1.3-6.5-1.2-9z" />
  <path d="M8 11c1.5-1 3.5-.5 5 1s2 3.5 1 5" />
</>);
export const IconPencilRuler = make(<>
  <path d="M4 20 15.5 8.5l3-3a2.1 2.1 0 0 0-3-3l-3 3L4 17v3z" />
  <path d="m13 6 4 4" />
  <path d="M8.5 20H20" />
</>);
export const IconAward = make(<>
  <circle cx="12" cy="9" r="5.5" />
  <path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7" />
</>);
export const IconClock = make(<>
  <circle cx="12" cy="12" r="8.5" />
  <path d="M12 7.5V12l3 2" />
</>);
export const IconShield = make(<>
  <path d="M12 3.5 19 6v5.5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-2.5z" />
  <path d="m9 12 2 2 4-4" />
</>);
export const IconPhone = make(<path d="M6.6 3.5h2.6l1.6 4-2 1.3a11 11 0 0 0 6.4 6.4l1.3-2 4 1.6v2.6a2 2 0 0 1-2.2 2C10.5 19 5 13.5 4.6 5.7a2 2 0 0 1 2-2.2z" />);
export const IconMail = make(<>
  <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
  <path d="m4 7 8 6 8-6" />
</>);
export const IconChat = make(<path d="M4 18.5V7a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 20 7v7a2.5 2.5 0 0 1-2.5 2.5H8L4 19.5" />);
export const IconGrid = make(<>
  <rect x="4" y="4" width="7" height="7" rx="2" />
  <rect x="13" y="4" width="7" height="7" rx="2" />
  <rect x="4" y="13" width="7" height="7" rx="2" />
  <rect x="13" y="13" width="7" height="7" rx="2" />
</>);
export const IconCake = make(<>
  <path d="M4 20h16M5 20v-6.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2V20" />
  <path d="M5 15.5c1.2 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0" />
  <path d="M12 11.5V8M12 5.5c.8-.7.8-1.5 0-2.5-.8 1-.8 1.8 0 2.5z" />
</>);
export const IconCard = make(<>
  <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
  <path d="M3 10h18M7 15h3" />
</>);
export const IconBox = make(<>
  <path d="M4 8 12 4l8 4v8l-8 4-8-4V8z" />
  <path d="m4 8 8 4 8-4M12 12v8" />
</>);
export const IconCheckCircle = make(<>
  <circle cx="12" cy="12" r="8.5" />
  <path d="m8.5 12.3 2.4 2.4 4.6-4.9" />
</>);
export const IconHourglass = make(<>
  <path d="M7 3.5h10M7 20.5h10" />
  <path d="M8 3.5c0 4 4 5 4 8.5s-4 4.5-4 8.5M16 3.5c0 4-4 5-4 8.5s4 4.5 4 8.5" />
</>);
export const IconCoins = make(<>
  <ellipse cx="9" cy="7" rx="5" ry="2.5" />
  <path d="M4 7v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V7" />
  <path d="M10 15.5c.6 1.2 2.6 2 5 2 2.8 0 5-1.1 5-2.5v-4c0-1.4-2.2-2.5-5-2.5" />
</>);
export const IconFolder = make(<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-10z" />);
export const IconRefresh = make(<>
  <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
  <path d="M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16" />
  <path d="M20 20v-4h-4" />
</>);
export const IconSearch = make(<>
  <circle cx="11" cy="11" r="6.5" />
  <path d="m20 20-4.2-4.2" />
</>);
export const IconDownload = make(<>
  <path d="M12 4v11M7 10l5 5 5-5" />
  <path d="M4 17v1.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V17" />
</>);
export const IconChevronDown = make(<path d="m6 9 6 6 6-6" />);
export const IconLogout = make(<>
  <path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14" />
  <path d="M10 8l-4 4 4 4M6 12h10" />
</>);
export const IconReceipt = make(<>
  <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2v-17z" />
  <path d="M9 8h6M9 12h6" />
</>);

export function IconInstagram({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconTikTok({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d="M14.5 3v3.2c0 2.9 2.4 5.3 5.3 5.3h.7v3.1c-1.9-.1-3.7-.8-5.2-1.9v4.9c0 3-2.4 5.4-5.4 5.4S4.5 20.6 4.5 17.6s2.4-5.4 5.4-5.4c.5 0 1 .1 1.5.2v3.2c-.4-.2-.9-.3-1.5-.3-1.7 0-3.1 1.4-3.1 3.1S8.2 21.5 9.9 21.5s3.1-1.4 3.1-3.1V3h1.5z" />
    </svg>
  );
}

export function IconWhatsApp({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path fill="currentColor" d="M20.52 3.48A11.91 11.91 0 0 0 12.04 0C5.46 0 .1 5.36.1 11.94c0 2.1.55 4.18 1.6 6.01L0 24l6.2-1.62a11.86 11.86 0 0 0 5.84 1.5h.01c6.58 0 11.94-5.36 11.94-11.94 0-3.19-1.24-6.19-3.47-8.46zM12.05 21.5h-.01a9.56 9.56 0 0 1-4.88-1.33l-.35-.2-3.68.96.98-3.59-.23-.37a9.54 9.54 0 0 1-1.47-5.13C2.41 6.7 6.76 2.35 12.04 2.35c2.57 0 4.98 1 6.8 2.81a9.54 9.54 0 0 1 2.82 6.81c0 5.28-4.35 9.53-9.61 9.53zm5.49-7.13c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.66.15-.2.3-.76.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.5-1.77-1.68-2.07-.17-.3-.02-.47.13-.62.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.66-1.6-.9-2.2-.24-.57-.49-.5-.66-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.06 2.9 1.2 3.1.15.2 2.07 3.17 5.02 4.44.7.3 1.25.47 1.68.6.7.22 1.34.19 1.84.12.56-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z" />
    </svg>
  );
}

export function Stars({ rating = 0, size = 14 }) {
  const full = Math.max(0, Math.min(5, Math.round(rating || 0)));
  return (
    <span className="stars" aria-label={`${full} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden className={i < full ? "on" : "off"}>
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z" />
        </svg>
      ))}
    </span>
  );
}
