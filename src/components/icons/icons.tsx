// ToolsFlow icon set — Claude design spec (24px grid, 1.75 stroke, round caps,
// one accent ink-dot per icon) in ToolsFlow colours: ink = currentColor,
// accent dot = theme --secondary (violet). No vermilion/paper palette.
import type { ComponentType, ReactNode } from "react";

export interface TfIconProps { className?: string; strokeWidth?: number }
export type TfIconComponent = ComponentType<TfIconProps>;

const TfSvg = ({ className, strokeWidth = 1.75, children }: TfIconProps & { children: ReactNode }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const TfPassportPhotoIcon = (props: TfIconProps) => (
  <TfSvg {...props}><rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10" r="2.6"/><path d="M7.5 17.5c1.2-1.8 2.7-2.6 4.5-2.6s3.3.8 4.5 2.6"/><circle cx="17.6" cy="5.4" r="1.5" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfImageCompressIcon = (props: TfIconProps) => (
  <TfSvg {...props}><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 16.5 9.5 12l3.5 3 2.5-2 4.5 3.5"/><path d="M17.5 3v3M15.8 4.6 17.5 6.2l1.7-1.6" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfPdfDocIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M7 3.5h7L19 8v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V5A1.5 1.5 0 0 1 6.5 3.5Z"/><path d="M14 3.5V8h5"/><path d="M8.5 16.5c1.5-2.5 3-3.5 4.5-3.5 1 0 1.6.7 1.6 1.6 0 1.2-1.2 1.9-2.6 1.9H9.5" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfBackgroundRemoverIcon = (props: TfIconProps) => (
  <TfSvg {...props}><rect x="4" y="4" width="16" height="16" rx="2.5" strokeDasharray="3.5 3"/><circle cx="12" cy="10.5" r="2.4"/><path d="M7.8 17c1.1-1.6 2.5-2.3 4.2-2.3s3.1.7 4.2 2.3"/><path d="M18.5 3.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfQrCodeIcon = (props: TfIconProps) => (
  <TfSvg {...props}><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><path d="M14 14h2.5v2.5H14zM18 18h2v2h-2z" fill="hsl(var(--secondary))" stroke="none"/><path d="M14 19.5h1.5M19.5 14v1.5"/></TfSvg>
);

export const TfTextToolsIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M5 6V4.5h14V6M12 4.5V19M9.5 19.5h5"/><circle cx="18.6" cy="17.6" r="1.6" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfResizeIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M9 4H5a1 1 0 0 0-1 1v4M15 4h4a1 1 0 0 1 1 1v4M9 20H5a1 1 0 0 1-1-1v-4M15 20h4a1 1 0 0 0 1-1v-4"/><rect x="9" y="9" width="6" height="6" rx="1.5" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfSignatureIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M4 17c2.5 0 3-6 4.5-6S10 15 11.5 15c2 0 2.5-5 4-5 1.2 0 1.5 1.8 3 1.8"/><path d="M4 20.5h16" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfCaptionIcon = (props: TfIconProps) => (
  <TfSvg {...props}><rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M7.5 10h6M7.5 14h9" /><circle cx="17.2" cy="10" r="1.4" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfSpeechIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M4 10v4h3l5 4.5v-13L7 10H4Z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfPasswordIcon = (props: TfIconProps) => (
  <TfSvg {...props}><circle cx="8.5" cy="14.5" r="4.5"/><path d="M12 11 20 3M16.5 6.5l3 3M14 9l2.2 2.2"/><circle cx="8.5" cy="14.5" r="1.4" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfColorPickerIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-.8-.6-1.3-.6-2.1 0-.9.8-1.7 1.9-1.7H17a4.5 4.5 0 0 0 4.5-4.5c0-3.9-4.2-7-9.5-7Z"/><circle cx="7.5" cy="10" r="1.3" fill="hsl(var(--secondary))" stroke="none"/><circle cx="12" cy="7.5" r="1.3"/><circle cx="16.5" cy="10.5" r="1.3"/></TfSvg>
);

export const TfJsonCodeIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M9 4.5c-2 0-2.5 1-2.5 2.8v3.2c0 1-.6 1.5-1.5 1.5 0.9 0 1.5.5 1.5 1.5v3.2c0 1.8.5 2.8 2.5 2.8M15 4.5c2 0 2.5 1 2.5 2.8v3.2c0 1 .6 1.5 1.5 1.5-.9 0-1.5.5-1.5 1.5v3.2c0 1.8-.5 2.8-2.5 2.8"/><circle cx="12" cy="12" r="1.4" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfBase64Icon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M8 5 4.5 12 8 19M16 5l3.5 7L16 19"/><path d="M13.5 4.5l-3 15" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfUrlLinkIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M10.5 13.5a4.2 4.2 0 0 0 6 0l3-3a4.24 4.24 0 1 0-6-6l-1.7 1.7M13.5 10.5a4.2 4.2 0 0 0-6 0l-3 3a4.24 4.24 0 1 0 6 6l1.7-1.7"/><circle cx="12" cy="12" r="1.3" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfDownloadIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M12 4v10.5M7.5 10.5 12 15l4.5-4.5"/><path d="M4.5 19.5h15" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfDropUploadIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M12 15.5v-11M7.5 9 12 4.5 16.5 9"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13A1.5 1.5 0 0 0 20 18.5V15" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfCoffeeIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M5 9.5h11V15a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5Z"/><path d="M16 10.5h1.8a3 3 0 0 1 0 6H16"/><path d="M8.5 3.5c0 1.2-1 1.6-1 2.8M12 3.5c0 1.2-1 1.6-1 2.8" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfSearchCommandIcon = (props: TfIconProps) => (
  <TfSvg {...props}><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/><path d="M8.8 8.8h.01M11 8.8h.01M13.2 8.8h.01M8.8 11h.01M11 11h.01M13.2 11h.01" stroke="hsl(var(--secondary))" strokeWidth="2.4"/></TfSvg>
);

export const TfFavoriteIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M12 20s-7-4.3-9-8.5C1.6 8.2 3.6 5 6.8 5c2 0 3.9 1.1 5.2 3 1.3-1.9 3.2-3 5.2-3 3.2 0 5.2 3.2 3.8 6.5C19 15.7 12 20 12 20Z"/><circle cx="12" cy="11.5" r="1.5" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfRecentIcon = (props: TfIconProps) => (
  <TfSvg {...props}><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfCategoryImageIcon = (props: TfIconProps) => (
  <TfSvg {...props}><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6" fill="hsl(var(--secondary))" stroke="none"/><path d="M4 16.5 9.5 12l3.5 3 2.5-2 4.5 3.5"/></TfSvg>
);

export const TfCategoryPdfIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M7 3.5h7L19 8v12a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V5A1.5 1.5 0 0 1 6.5 3.5Z"/><path d="M14 3.5V8h5"/><path d="M8.5 13h7M8.5 16.5h4.5" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfCategoryTextIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M5.5 6.5h13M5.5 12h13M5.5 17.5h8"/><circle cx="17.8" cy="17.5" r="1.5" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfCategoryDevIcon = (props: TfIconProps) => (
  <TfSvg {...props}><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="m8 10-2.2 2L8 14M16 10l2.2 2L16 14"/><path d="M13.2 9.5l-2.4 5" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfCategoryDesignIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M12 3.5 20 8v8l-8 4.5L4 16V8Z"/><path d="M12 12 20 8M12 12v8.5M12 12 4 8"/><circle cx="12" cy="12" r="1.4" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfCategorySecurityIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M12 3.5 5 6v5.5c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6Z"/><path d="m9 11.8 2.2 2.2 4-4.2" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfSparkleEnhanceIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M11 4l1.4 4.6L17 10l-4.6 1.4L11 16l-1.4-4.6L5 10l4.6-1.4Z"/><path d="M18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfPrintSheetIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M7 8V4.5h10V8"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 13.5h10v6H7z"/><circle cx="17.3" cy="11" r="1.1" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfCheckShieldIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M12 3.5 5 6v5.5c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6Z"/><circle cx="12" cy="11.5" r="1.6" fill="hsl(var(--secondary))" stroke="none"/></TfSvg>
);

export const TfHeicConvertIcon = (props: TfIconProps) => (
  <TfSvg {...props}><rect x="3.5" y="5" width="12" height="14" rx="2.5"/><circle cx="7.5" cy="10" r="1.4"/><path d="M4 16.5 8 13l2.5 2.2L13 13.5l2.5 2"/><path d="M17.5 9.5h3M19 8l1.5 1.5L19 11" stroke="hsl(var(--secondary))"/></TfSvg>
);

export const TfExifShieldIcon = (props: TfIconProps) => (
  <TfSvg {...props}><path d="M12 3.5 5 6v5.5c0 4.5 3 7.7 7 9 4-1.3 7-4.5 7-9V6Z"/><path d="M12 8.2c-1.7 0-3 1.3-3 2.9 0 2.1 3 4.7 3 4.7s3-2.6 3-4.7c0-1.6-1.3-2.9-3-2.9Z"/><path d="m8.5 16.5 7-7" stroke="hsl(var(--secondary))"/></TfSvg>
);

/** Slug -> own icon, for tool cards (falls back to category icon). */
export const toolIconBySlug: Record<string, TfIconComponent> = {
  "image-compressor": TfImageCompressIcon,
  "image-resizer": TfResizeIcon,
  "background-remover": TfBackgroundRemoverIcon,
  "ai-image-enhancer": TfSparkleEnhanceIcon,
  "heic-to-jpg": TfHeicConvertIcon,
  "exif-remover": TfExifShieldIcon,
  "jpg-to-pdf": TfPdfDocIcon,
  "pdf-to-jpg": TfCategoryPdfIcon,
  "pdf-compressor": TfPdfDocIcon,
  "word-counter": TfTextToolsIcon,
  "text-to-speech": TfSpeechIcon,
  "caption-generator": TfCaptionIcon,
  "qr-generator": TfQrCodeIcon,
  "url-shortener": TfUrlLinkIcon,
  "password-generator": TfPasswordIcon,
  "color-picker": TfColorPickerIcon,
  "json-formatter": TfJsonCodeIcon,
  "base64-tool": TfBase64Icon,
  "passport-size-photo-maker-india": TfPassportPhotoIcon,
  "signature-resize-online": TfSignatureIcon,
};
export const categoryIconByName: Record<string, TfIconComponent> = {
  "Image Tools": TfCategoryImageIcon,
  "PDF Tools": TfCategoryPdfIcon,
  "Text Tools": TfCategoryTextIcon,
  "Utility Tools": TfSparkleEnhanceIcon,
  "Developer Tools": TfCategoryDevIcon,
  "Design Tools": TfCategoryDesignIcon,
  "Security Tools": TfCategorySecurityIcon,
};
