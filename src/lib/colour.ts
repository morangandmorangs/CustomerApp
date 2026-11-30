import type { BannerDto } from '@/api/banners';
import { bannerPhoto } from '@/constants/tokens';

/** "#RRGGBB" → [r, g, b], 0–255. */
function channels(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

const toHex = (rgb: number[]) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;

/** WCAG relative luminance. */
function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two "#RRGGBB" colours, 1–21. */
export function contrastRatio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** `amount` (0–1) of `color` laid over `base`. */
export function mix(base: string, color: string, amount: number) {
  const from = channels(base);
  const to = channels(color);
  return toHex(from.map((c, i) => c + (to[i] - c) * amount));
}

export const isHexColour = (value: string | undefined): value is string =>
  value !== undefined && /^#[0-9a-fA-F]{6}$/.test(value);

/**
 * A picture banner's colours from its colour (`BannerDto.color`): dark text, green
 * tag and button on a light colour, white text, amber tag and white button on a dark
 * one, whichever reads better. The softer description colour only where it still
 * reads at 4.5:1. localMart-SuperAdmin's `pictureBannerLook` mirrors this.
 */
export function pictureBannerLook(color?: string) {
  const background = isHexColour(color) ? color : bannerPhoto.scrim;
  const light =
    contrastRatio(background, bannerPhoto.onLight.ink) >= contrastRatio(background, bannerPhoto.onDark.ink);
  const look = light ? bannerPhoto.onLight : bannerPhoto.onDark;
  const inkMuted = contrastRatio(background, look.inkMuted) >= 4.5 ? look.inkMuted : look.ink;
  return { background, ...look, inkMuted };
}

/** Dark or white text, whichever reads better on `background`. */
export const readableInk = (background: string) =>
  contrastRatio(background, bannerPhoto.onLight.ink) >= contrastRatio(background, bannerPhoto.onDark.ink)
    ? bannerPhoto.onLight.ink
    : bannerPhoto.onDark.ink;

type TextLook = { ink: string; inkMuted: string; button: string; buttonInk: string };

/**
 * A banner's look with the admin's own colours (title, description, button)
 * over the automatic ones. The button's label stays automatic, dark or white
 * for the button colour. localMart-SuperAdmin's `withAdminColours` mirrors this.
 */
export function withAdminColours<T extends TextLook>(
  look: T,
  { titleColor, descriptionColor, buttonColor }: Pick<BannerDto, 'titleColor' | 'descriptionColor' | 'buttonColor'>,
): T {
  return {
    ...look,
    ink: isHexColour(titleColor) ? titleColor : look.ink,
    inkMuted: isHexColour(descriptionColor) ? descriptionColor : look.inkMuted,
    button: isHexColour(buttonColor) ? buttonColor : look.button,
    buttonInk: isHexColour(buttonColor) ? readableInk(buttonColor) : look.buttonInk,
  };
}
