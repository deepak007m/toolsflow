// Flag chips — Claude spec: simplified 3:2 SVG, rounded chip, 1px outline.
// Self-hosted in code, no CDN, no emoji. 19 passport countries.
import type { ReactNode } from "react";

export interface TfFlagProps { className?: string }

const TfFlagSvg = ({ className, label, children }: TfFlagProps & { label: string; children: ReactNode }) => (
  <svg className={className} viewBox="0 0 36 24" role="img" aria-label={label}
    style={{ borderRadius: "18%", overflow: "hidden", boxShadow: "0 1px 3px rgb(0 0 0 / .25)", outline: "1px solid rgb(128 140 160 / .35)", flex: "none" }}>
    {children}
  </svg>
);

export const flagBySlug: Record<string, (props: TfFlagProps) => JSX.Element> = {
  "united-states": (props: TfFlagProps) => (
    <TfFlagSvg label="United States flag" {...props}><rect width="36" height="24" fill="#fff"/><g fill="#B22234"><rect y="0.00" width="36" height="1.85"/><rect y="3.43" width="36" height="1.85"/><rect y="6.86" width="36" height="1.85"/><rect y="10.29" width="36" height="1.85"/><rect y="13.71" width="36" height="1.85"/><rect y="17.14" width="36" height="1.85"/><rect y="20.57" width="36" height="1.85"/></g><rect width="15" height="12.9" fill="#3C3B6E"/><g fill="#fff"><circle cx="2.5" cy="2.5" r=".8"/><circle cx="2.5" cy="5.5" r=".8"/><circle cx="2.5" cy="8.5" r=".8"/><circle cx="2.5" cy="11" r=".8"/><circle cx="6" cy="2.5" r=".8"/><circle cx="6" cy="5.5" r=".8"/><circle cx="6" cy="8.5" r=".8"/><circle cx="6" cy="11" r=".8"/><circle cx="9.5" cy="2.5" r=".8"/><circle cx="9.5" cy="5.5" r=".8"/><circle cx="9.5" cy="8.5" r=".8"/><circle cx="9.5" cy="11" r=".8"/><circle cx="13" cy="2.5" r=".8"/><circle cx="13" cy="5.5" r=".8"/><circle cx="13" cy="8.5" r=".8"/><circle cx="13" cy="11" r=".8"/></g></TfFlagSvg>
  ),
  "united-kingdom": (props: TfFlagProps) => (
    <TfFlagSvg label="United Kingdom flag" {...props}><rect width="36" height="24" fill="#012169"/><path d="M0 0 36 24M36 0 0 24" stroke="#fff" strokeWidth="4.5"/><path d="M0 0 36 24M36 0 0 24" stroke="#C8102E" strokeWidth="1.6"/><path d="M18 0v24M0 12h36" stroke="#fff" strokeWidth="7"/><path d="M18 0v24M0 12h36" stroke="#C8102E" strokeWidth="4.2"/></TfFlagSvg>
  ),
  "canada": (props: TfFlagProps) => (
    <TfFlagSvg label="Canada flag" {...props}><rect width="36" height="24" fill="#fff"/><rect width="9" height="24" fill="#D80621"/><rect x="27" width="9" height="24" fill="#D80621"/><path d="M18 4l1.6 3.4 2.6-1.6-1 3.4 3.2.6-2.8 2.2 1.6 2.8-3.4-1-.8 4h-2l-.8-4-3.4 1 1.6-2.8L11.6 10l3.2-.6-1-3.4 2.6 1.6Z" fill="#D80621"/></TfFlagSvg>
  ),
  "australia": (props: TfFlagProps) => (
    <TfFlagSvg label="Australia flag" {...props}><rect width="36" height="24" fill="#00247D"/><path d="M0 0l18 12M18 0 0 12" stroke="#fff" strokeWidth="2.6"/><path d="M0 0l18 12M18 0 0 12" stroke="#C8102E" strokeWidth="1"/><path d="M9 0v12M0 6h18" stroke="#fff" strokeWidth="4"/><path d="M9 0v12M0 6h18" stroke="#C8102E" strokeWidth="2.4"/><g fill="#fff"><circle cx="9" cy="18" r="1.8"/><circle cx="27" cy="5" r="1.3"/><circle cx="30" cy="10" r="1.3"/><circle cx="26.5" cy="14" r="1.3"/><circle cx="29.5" cy="19" r="1.3"/><circle cx="24" cy="9.5" r=".9"/></g></TfFlagSvg>
  ),
  "germany": (props: TfFlagProps) => (
    <TfFlagSvg label="Germany flag" {...props}><rect width="36" height="8" fill="#151515"/><rect y="8" width="36" height="8" fill="#DD0000"/><rect y="16" width="36" height="8" fill="#FFCE00"/></TfFlagSvg>
  ),
  "france": (props: TfFlagProps) => (
    <TfFlagSvg label="France flag" {...props}><rect width="12" height="24" fill="#0055A4"/><rect x="12" width="12" height="24" fill="#fff"/><rect x="24" width="12" height="24" fill="#EF4135"/></TfFlagSvg>
  ),
  "new-zealand": (props: TfFlagProps) => (
    <TfFlagSvg label="New Zealand flag" {...props}><rect width="36" height="24" fill="#00247D"/><path d="M0 0l18 12M18 0 0 12" stroke="#fff" strokeWidth="2.6"/><path d="M0 0l18 12M18 0 0 12" stroke="#C8102E" strokeWidth="1"/><path d="M9 0v12M0 6h18" stroke="#fff" strokeWidth="4"/><path d="M9 0v12M0 6h18" stroke="#C8102E" strokeWidth="2.4"/><g fill="#CC142B" stroke="#fff" strokeWidth=".5"><circle cx="27" cy="5" r="1.5"/><circle cx="30" cy="10" r="1.5"/><circle cx="26.5" cy="14.5" r="1.5"/><circle cx="29.5" cy="19.5" r="1.5"/></g></TfFlagSvg>
  ),
  "singapore": (props: TfFlagProps) => (
    <TfFlagSvg label="Singapore flag" {...props}><rect width="36" height="12" fill="#EF3340"/><rect y="12" width="36" height="12" fill="#fff"/><path d="M10.5 3.2a4.6 4.6 0 1 0 0 5.6 5.6 5.6 0 0 1 0-5.6Z" fill="#fff"/><g fill="#fff"><circle cx="14" cy="3.6" r=".9"/><circle cx="16.4" cy="5.2" r=".9"/><circle cx="15.4" cy="8" r=".9"/><circle cx="12.6" cy="8" r=".9"/><circle cx="11.6" cy="5.2" r=".9"/></g></TfFlagSvg>
  ),
  "india": (props: TfFlagProps) => (
    <TfFlagSvg label="India flag" {...props}><rect width="36" height="8" fill="#FF9933"/><rect y="8" width="36" height="8" fill="#fff"/><rect y="16" width="36" height="8" fill="#138808"/><circle cx="18" cy="12" r="3.1" fill="none" stroke="#000080" strokeWidth=".9"/><g stroke="#000080" strokeWidth=".55"><path d="M18 12 20.9 12"/><path d="M18 12 20.511473670974873 13.45"/><path d="M18 12 19.45 14.511473670974873"/><path d="M18 12 18 14.9"/><path d="M18 12 16.55 14.511473670974873"/><path d="M18 12 15.488526329025127 13.45"/><path d="M18 12 15.1 12"/><path d="M18 12 15.488526329025127 10.55"/><path d="M18 12 16.549999999999997 9.488526329025127"/><path d="M18 12 18 9.1"/><path d="M18 12 19.45 9.488526329025127"/><path d="M18 12 20.511473670974873 10.549999999999999"/></g><circle cx="18" cy="12" r=".7" fill="#000080"/></TfFlagSvg>
  ),
  "schengen-visa": (props: TfFlagProps) => (
    <TfFlagSvg label="Schengen / EU flag" {...props}><rect width="36" height="24" fill="#039"/><g fill="#FC0"><circle cx="18.00" cy="5.00" r="1.15"/><circle cx="21.50" cy="5.94" r="1.15"/><circle cx="24.06" cy="8.50" r="1.15"/><circle cx="25.00" cy="12.00" r="1.15"/><circle cx="24.06" cy="15.50" r="1.15"/><circle cx="21.50" cy="18.06" r="1.15"/><circle cx="18.00" cy="19.00" r="1.15"/><circle cx="14.50" cy="18.06" r="1.15"/><circle cx="11.94" cy="15.50" r="1.15"/><circle cx="11.00" cy="12.00" r="1.15"/><circle cx="11.94" cy="8.50" r="1.15"/><circle cx="14.50" cy="5.94" r="1.15"/></g></TfFlagSvg>
  ),
  "china-visa": (props: TfFlagProps) => (
    <TfFlagSvg label="China flag" {...props}><rect width="36" height="24" fill="#DE2910"/><g fill="#FFDE00"><path d="M7 3.5l1 2.6 2.8.1-2.2 1.7.8 2.7L7 9l-2.4 1.6.8-2.7L3.2 6.2 6 6.1Z"/><circle cx="13.5" cy="4.5" r="1.1"/><circle cx="15" cy="7.5" r="1.1"/><circle cx="15" cy="11" r="1.1"/><circle cx="13.5" cy="14" r="1.1"/></g></TfFlagSvg>
  ),
  "japan": (props: TfFlagProps) => (
    <TfFlagSvg label="Japan flag" {...props}><rect width="36" height="24" fill="#fff"/><circle cx="18" cy="12" r="4.8" fill="#BC002D"/></TfFlagSvg>
  ),
  "south-korea": (props: TfFlagProps) => (
    <TfFlagSvg label="South Korea flag" {...props}><rect width="36" height="24" fill="#fff"/><path d="M18 6a6 6 0 0 1 0 12 3 3 0 0 1 0-6 3 3 0 0 0 0-6Z" fill="#CD2E3A"/><path d="M18 18a6 6 0 0 1 0-12 3 3 0 0 1 0 6 3 3 0 0 0 0 6Z" fill="#0047A0"/><g stroke="#111" strokeWidth="1.3"><path d="M4 4h6M4 6.2h6M4 8.4h6M26 15.6h6M26 17.8h6M26 20h6"/><path d="M26 4h2.4M29.6 4H32M26 6.2h6M26 8.4h2.4M29.6 8.4H32"/><path d="M4 15.6h2.4M7.6 15.6H10M4 17.8h2.4M7.6 17.8H10M4 20h6"/></g></TfFlagSvg>
  ),
  "brazil": (props: TfFlagProps) => (
    <TfFlagSvg label="Brazil flag" {...props}><rect width="36" height="24" fill="#009739"/><path d="M18 3 33 12 18 21 3 12Z" fill="#FEDD00"/><circle cx="18" cy="12" r="4.6" fill="#012169"/><path d="M13.8 10.2c3 1.8 6 2.2 8.6 1.4" stroke="#fff" strokeWidth="1.1" fill="none"/><g fill="#fff"><circle cx="16.5" cy="13.5" r=".55"/><circle cx="19" cy="14.5" r=".55"/><circle cx="20.5" cy="13" r=".55"/></g></TfFlagSvg>
  ),
  "south-africa": (props: TfFlagProps) => (
    <TfFlagSvg label="South Africa flag" {...props}><rect width="36" height="24" fill="#fff"/><rect width="36" height="10" fill="#E03C31"/><rect y="14" width="36" height="10" fill="#001489"/><path d="M0 2.5 13 12 0 21.5v-4.2L8.6 12 0 6.7Z" fill="#000"/><path d="M0 1.2 15.5 12 0 22.8v-2.4L11.8 12 0 3.6Z" fill="#FFB612"/><path d="M0 0h4.5L18 10.2h18v3.6H18L4.5 24H0v-2.2L12 12 0 2.2Z" fill="#007749"/></TfFlagSvg>
  ),
  "netherlands": (props: TfFlagProps) => (
    <TfFlagSvg label="Netherlands flag" {...props}><rect width="36" height="8" fill="#AE1C28"/><rect y="8" width="36" height="8" fill="#fff"/><rect y="16" width="36" height="8" fill="#21468B"/></TfFlagSvg>
  ),
  "spain": (props: TfFlagProps) => (
    <TfFlagSvg label="Spain flag" {...props}><rect width="36" height="24" fill="#F1BF00"/><rect width="36" height="6" fill="#AA151B"/><rect y="18" width="36" height="6" fill="#AA151B"/><rect x="8" y="9" width="4.5" height="6" rx="1" fill="#AA151B"/><rect x="9.2" y="10.2" width="2.1" height="2.2" fill="#F1BF00"/></TfFlagSvg>
  ),
  "italy": (props: TfFlagProps) => (
    <TfFlagSvg label="Italy flag" {...props}><rect width="12" height="24" fill="#009246"/><rect x="12" width="12" height="24" fill="#fff"/><rect x="24" width="12" height="24" fill="#CE2B37"/></TfFlagSvg>
  ),
  "ireland-visa": (props: TfFlagProps) => (
    <TfFlagSvg label="Ireland flag" {...props}><rect width="12" height="24" fill="#169B62"/><rect x="12" width="12" height="24" fill="#fff"/><rect x="24" width="12" height="24" fill="#FF883E"/></TfFlagSvg>
  ),
};

export const TfFlag = ({ slug, className }: { slug: string; className?: string }) => {
  const Flag = flagBySlug[slug];
  return Flag ? <Flag className={className} /> : null;
};
