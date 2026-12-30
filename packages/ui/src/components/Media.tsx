import * as D from '@radix-ui/react-dialog';
import { useRef, useState, type ElementType, type HTMLAttributes, type ReactNode, type RefObject, type SVGProps } from 'react';
import { cn } from '../lib/cn';
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from '../lib/icons';

/* ---------------------------------------------------------------- Timeline */

export interface TimelineItem {
  /** Data ou período, como texto (ex.: "Mar 2019"). Use `dateTime` pra máquina. */
  date: ReactNode;
  dateTime?: string;
  title: ReactNode;
  text?: ReactNode;
  /** Foto opcional ao lado do texto. */
  image?: { src: string; alt: string };
  /** Destaca o marco (ex.: noivado). */
  highlight?: boolean;
}
export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  items: TimelineItem[];
  /** `side` alterna esquerda/direita em telas largas; no celular vira uma coluna. */
  layout?: 'single' | 'side';
  serif?: boolean;
  /** Nível do título de cada marco, pra seguir a ordem da página. Padrão h3. */
  headingLevel?: 2 | 3 | 4;
}
/** Linha do tempo em lista ordenada (o leitor de tela lê na ordem). */
export function Timeline({ items, layout = 'single', serif, headingLevel = 3, className, ...p }: TimelineProps) {
  const H = `h${headingLevel}` as 'h2' | 'h3' | 'h4';
  return (
    <ol className={cn('ui-timeline', `ui-timeline--${layout}`, className)} {...p}>
      {items.map((it, i) => (
        <li key={i} className="ui-timeline__item" data-highlight={it.highlight || undefined}>
          <span className="ui-timeline__dot" aria-hidden="true" />
          <div className="ui-timeline__card">
            <time className="ui-timeline__date" dateTime={it.dateTime}>{it.date}</time>
            <H className={cn('ui-timeline__title', serif && 'ui-serif')}>{it.title}</H>
            {it.text && <div className="ui-timeline__text">{it.text}</div>}
            {it.image && <img className="ui-timeline__img" src={it.image.src} alt={it.image.alt} loading="lazy" />}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---------------------------------------------------------------- Fotos: Lightbox, PhotoGrid, MasonryGallery */

export interface Photo {
  src: string;
  alt: string;
  /** Versão maior pra abrir no lightbox. Padrão: src. */
  full?: string;
  caption?: ReactNode;
  width?: number;
  height?: number;
}

interface LightboxProps { photos: Photo[]; index: number | null; onIndexChange: (i: number | null) => void; triggerRef: RefObject<HTMLButtonElement | null> }
/** Foto ampliada com anterior/próxima (setas do teclado também) e legenda. */
function Lightbox({ photos, index, onIndexChange, triggerRef }: LightboxProps) {
  const ph = index == null ? null : photos[index];
  const go = (d: number) => index != null && onIndexChange((index + d + photos.length) % photos.length);
  return (
    <D.Root open={ph != null} onOpenChange={(o) => !o && onIndexChange(null)}>
      <D.Portal>
        <D.Overlay className="ui-lightbox__overlay" />
        <D.Content className="ui-lightbox" aria-describedby={undefined}
          onCloseAutoFocus={(e) => { if (triggerRef.current?.isConnected) { e.preventDefault(); triggerRef.current.focus(); } }}
          onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
          {ph && (
            <>
              <D.Title className="ui-sr-only">{`Foto ${index! + 1} de ${photos.length}: ${ph.alt}`}</D.Title>
              <figure className="ui-lightbox__figure">
                <img src={ph.full ?? ph.src} alt={ph.alt} />
                {ph.caption && <figcaption>{ph.caption}</figcaption>}
              </figure>
              {photos.length > 1 && (
                <>
                  <button type="button" className="ui-icon-btn ui-lightbox__nav ui-lightbox__nav--prev" aria-label="Foto anterior" onClick={() => go(-1)}><ChevronLeftIcon /></button>
                  <button type="button" className="ui-icon-btn ui-lightbox__nav ui-lightbox__nav--next" aria-label="Próxima foto" onClick={() => go(1)}><ChevronRightIcon /></button>
                </>
              )}
              <D.Close className="ui-icon-btn ui-lightbox__close" aria-label="Fechar foto"><XIcon /></D.Close>
            </>
          )}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

export interface PhotoGridProps extends HTMLAttributes<HTMLUListElement> {
  photos: Photo[];
  /** Largura mínima de cada foto; o número de colunas se ajusta. Padrão 160px. */
  minWidth?: number;
  /** Proporção fixa das células (ex.: "1 / 1", "4 / 3"). */
  ratio?: string;
  /** Abre a foto grande ao tocar. Padrão true. */
  lightbox?: boolean;
}
/** Grade de fotos com recorte igual. Cada foto é um botão que abre o lightbox. */
export function PhotoGrid({ photos, minWidth = 160, ratio = '1 / 1', lightbox = true, className, style, ...p }: PhotoGridProps) {
  const [open, setOpen] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  return (
    <>
      <ul className={cn('ui-photogrid', className)} style={{ ['--ui-photo-min' as string]: `${minWidth}px`, ['--ui-photo-ratio' as string]: ratio, ...style }} {...p}>
        {photos.map((ph, i) => (
          <li key={i}>
            <PhotoButton photo={ph} interactive={lightbox} onOpen={(trigger) => { triggerRef.current = trigger; setOpen(i); }} />
          </li>
        ))}
      </ul>
      {lightbox && <Lightbox photos={photos} index={open} onIndexChange={setOpen} triggerRef={triggerRef} />}
    </>
  );
}

export interface MasonryGalleryProps extends HTMLAttributes<HTMLUListElement> {
  photos: Photo[];
  /** Largura alvo de cada coluna. Padrão 240px. */
  columnWidth?: number;
  lightbox?: boolean;
}
/** Galeria em colunas (alturas livres, estilo mural). Ordem de leitura segue a lista. */
export function MasonryGallery({ photos, columnWidth = 240, lightbox = true, className, style, ...p }: MasonryGalleryProps) {
  const [open, setOpen] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  return (
    <>
      <ul className={cn('ui-masonry', className)} style={{ columnWidth, ...style }} {...p}>
        {photos.map((ph, i) => (
          <li key={i}><PhotoButton photo={ph} interactive={lightbox} onOpen={(trigger) => { triggerRef.current = trigger; setOpen(i); }} free /></li>
        ))}
      </ul>
      {lightbox && <Lightbox photos={photos} index={open} onIndexChange={setOpen} triggerRef={triggerRef} />}
    </>
  );
}

function PhotoButton({ photo, interactive, onOpen, free }: { photo: Photo; interactive: boolean; onOpen: (trigger: HTMLButtonElement) => void; free?: boolean }) {
  const img = <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />;
  const body = (
    <figure className={cn('ui-photo', free && 'ui-photo--free')}>
      {img}
      {photo.caption && <figcaption className="ui-photo__caption">{photo.caption}</figcaption>}
    </figure>
  );
  if (!interactive) return body;
  return <button type="button" className="ui-photo__btn" onClick={(e) => onOpen(e.currentTarget)} aria-haspopup="dialog" aria-label={`Ampliar: ${photo.alt}`}>{body}</button>;
}

/* ---------------------------------------------------------------- AppTile */

export type AppStatus = 'online' | 'offline' | 'degraded' | 'unknown';
const STATUS_LABEL: Record<AppStatus, string> = { online: 'No ar', offline: 'Fora do ar', degraded: 'Lento', unknown: 'Sem resposta' };
export interface AppTileProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  name: ReactNode;
  /** Ícone ou logo (img, svg ou emoji dentro de span). */
  icon?: ReactNode;
  description?: ReactNode;
  href?: string;
  linkAs?: ElementType;
  /** Estado mostrado com ponto + palavra (nunca só cor). */
  status?: AppStatus;
  /** Texto do estado, se quiser trocar o padrão (ex.: "Atualizando"). */
  statusLabel?: ReactNode;
  /** Abre em nova aba. */
  external?: boolean;
}
/** Cartão de app/serviço com estado (homepage do servidor, atalhos). Vira link se tiver href. */
export function AppTile({ name, icon, description, href, linkAs, status, statusLabel, external, className, ...p }: AppTileProps) {
  const L: ElementType = linkAs ?? (href ? 'a' : 'div');
  const ext = external && href ? { target: '_blank', rel: 'noreferrer noopener' } : {};
  return (
    <L href={href} className={cn('ui-apptile', !!icon && 'ui-apptile--icon', href && 'ui-apptile--link', className)} {...ext} {...p}>
      {icon && <span className="ui-apptile__icon" aria-hidden="true">{icon}</span>}
      <span className="ui-apptile__text">
        <span className="ui-apptile__name">{name}{external && href && <span className="ui-sr-only"> (abre em nova aba)</span>}</span>
        {description && <span className="ui-apptile__desc">{description}</span>}
      </span>
      {status && (
        <span className="ui-apptile__status" data-status={status}>
          <span className="ui-apptile__dot" aria-hidden="true" />
          {statusLabel ?? STATUS_LABEL[status]}
        </span>
      )}
    </L>
  );
}

/* ---------------------------------------------------------------- WeatherIcon */

export type WeatherKind = 'clear' | 'clear-night' | 'partly-cloudy' | 'partly-cloudy-night' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'heavy-rain' | 'storm' | 'snow' | 'wind';
export const WEATHER_LABEL: Record<WeatherKind, string> = {
  clear: 'Céu limpo', 'clear-night': 'Noite limpa', 'partly-cloudy': 'Sol entre nuvens', 'partly-cloudy-night': 'Noite com nuvens', cloudy: 'Nublado',
  fog: 'Neblina', drizzle: 'Garoa', rain: 'Chuva', 'heavy-rain': 'Chuva forte', storm: 'Tempestade', snow: 'Neve', wind: 'Vento',
};
/** Converte o código WMO (Open-Meteo, Home Assistant met/OWM usam parecido) num tipo de ícone. */
export function weatherFromWmo(code: number, isDay = true): WeatherKind {
  if (code === 0 || code === 1) return isDay ? 'clear' : 'clear-night';
  if (code === 2) return isDay ? 'partly-cloudy' : 'partly-cloudy-night';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 51 && code <= 57) return 'drizzle';
  if (code === 65 || code === 67 || code === 82) return 'heavy-rain';
  if ((code >= 61 && code <= 66) || code === 80 || code === 81) return 'rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'cloudy';
}
/** Converte os estados de clima do Home Assistant (weather.*) num tipo de ícone. */
export function weatherFromHA(state: string): WeatherKind {
  const m: Record<string, WeatherKind> = {
    sunny: 'clear', 'clear-night': 'clear-night', partlycloudy: 'partly-cloudy', cloudy: 'cloudy', fog: 'fog', rainy: 'rain', pouring: 'heavy-rain',
    lightning: 'storm', 'lightning-rainy': 'storm', snowy: 'snow', 'snowy-rainy': 'snow', hail: 'storm', windy: 'wind', 'windy-variant': 'wind', exceptional: 'storm',
  };
  return Object.hasOwn(m, state) ? m[state] : 'cloudy';
}

const sun = <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>;
const moon = <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />;
const cloud = <path d="M7 18.5h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 10a4.25 4.25 0 0 0 0 8.5z" />;
const smallSun = <><circle cx="8.5" cy="8" r="3" /><path d="M8.5 2.5v1.2M3 8h1.2M4.6 4.1l.9.9M12.4 4.1l-.9.9" /></>;
const smallMoon = <path d="M11.5 9.8A4.5 4.5 0 0 1 6 4.3a4.5 4.5 0 1 0 5.5 5.5z" />;
const cloudLow = <path d="M8 16.5h9a3.5 3.5 0 0 0 .5-6.96A4.8 4.8 0 0 0 8.5 9.2 3.7 3.7 0 0 0 8 16.5z" />;
const drops = (n: number) => Array.from({ length: n }, (_, i) => <path key={i} d={`M${8 + i * 4} 19l-1 2.5`} />);
const SHAPES: Record<WeatherKind, ReactNode> = {
  clear: sun,
  'clear-night': moon,
  'partly-cloudy': <>{smallSun}{cloudLow}</>,
  'partly-cloudy-night': <>{smallMoon}{cloudLow}</>,
  cloudy: cloud,
  fog: <><path d="M7 12.5h10a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1A3 3 0 0 0 7 12.5z" /><path d="M4 16h16M6 19.5h12" /></>,
  drizzle: <><path d="M7 15.5h10a3.75 3.75 0 0 0 .5-7.47A5.2 5.2 0 0 0 7 7.5a4 4 0 0 0 0 8z" />{drops(3)}</>,
  rain: <><path d="M7 15.5h10a3.75 3.75 0 0 0 .5-7.47A5.2 5.2 0 0 0 7 7.5a4 4 0 0 0 0 8z" /><path d="M8 18l-1.5 3.5M12 18l-1.5 3.5M16 18l-1.5 3.5" /></>,
  'heavy-rain': <><path d="M7 14.5h10a3.75 3.75 0 0 0 .5-7.47A5.2 5.2 0 0 0 7 6.5a4 4 0 0 0 0 8z" /><path d="M7 17l-2 4.5M11 17l-2 4.5M15 17l-2 4.5M19 17l-2 4.5" /></>,
  storm: <><path d="M7 14.5h10a3.75 3.75 0 0 0 .5-7.47A5.2 5.2 0 0 0 7 6.5a4 4 0 0 0 0 8z" /><path d="M12.5 14.5l-2.5 4h3l-2 3.5" /></>,
  snow: <><path d="M7 14.5h10a3.75 3.75 0 0 0 .5-7.47A5.2 5.2 0 0 0 7 6.5a4 4 0 0 0 0 8z" /><path d="M8 18.5v.01M12 20v.01M16 18.5v.01M10 21.5v.01M14 21.5v.01" /></>,
  wind: <path d="M3 9h11a2.5 2.5 0 1 0-2.5-2.5M3 13h15a2.5 2.5 0 1 1-2.5 2.5M3 17h8" />,
};
export interface WeatherIconProps extends Omit<SVGProps<SVGSVGElement>, 'title'> {
  kind: WeatherKind;
  /** Tamanho em px. Padrão 24. */
  size?: number;
  /** Texto pro leitor de tela. Padrão: nome do tempo em português. Passe "" se houver texto ao lado. */
  title?: string;
}
/** Ícone do tempo em traço (cor = currentColor), mesma linguagem dos ícones do pacote. */
export function WeatherIcon({ kind, size = 24, title, className, ...p }: WeatherIconProps) {
  const label = title ?? WEATHER_LABEL[kind];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"
      className={cn('ui-weather', `ui-weather--${kind}`, className)} role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} {...p}>
      {SHAPES[kind]}
    </svg>
  );
}
