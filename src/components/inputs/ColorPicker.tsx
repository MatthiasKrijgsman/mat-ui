import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { IconColorPicker } from "@tabler/icons-react";
import { formatHex, hexToHsv, hsvToHex, type HSV } from "@/util/color.util.ts";
import { usePointerDrag } from "@/hooks/use-pointer-drag.ts";
import { classNames } from "@/util/classnames.util.ts";
import { useLocale } from "@/locale/use-locale.ts";
import { sizeIconClasses } from "@/control-size/control-size.util.ts";
import { Input } from "@/components/inputs/Input.tsx";


const HUE_GRADIENT = 'linear-gradient(to right, #f00 0%, #ff0 16.66%, #0f0 33.33%, #0ff 50%, #00f 66.66%, #f0f 83.33%, #f00 100%)';
const SV_SATURATION_GRADIENT = 'linear-gradient(to right, #fff, rgba(255,255,255,0))';
const SV_VALUE_GRADIENT = 'linear-gradient(to top, #000, rgba(0,0,0,0))';
const THUMB_SHADOW = '0 0 0 1px rgba(0,0,0,0.15)';
const THUMB_SIZE = 14;
const THUMB_SIZE_ACTIVE = 28;
const THUMB_RADIUS = 6;
const THUMB_RADIUS_ACTIVE = 8;
const THUMB_SPRING = { type: 'spring', stiffness: 500, damping: 18, mass: 0.6 } as const;

const thumbAnimate = (active: boolean) => {
  const size = active ? THUMB_SIZE_ACTIVE : THUMB_SIZE;
  const half = size / 2;
  return {
    width: size,
    height: size,
    marginLeft: -half,
    marginTop: -half,
    borderRadius: active ? THUMB_RADIUS_ACTIVE : THUMB_RADIUS,
  };
};

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/* The EyeDropper API samples any pixel on screen. It ships in Chromium only
 * (Chrome, Edge, Opera) and is not in TypeScript's DOM lib, so it is typed
 * here and feature-detected: browsers without it simply get no button. */
type EyeDropperConstructor = new () => { open: () => Promise<{ sRGBHex: string }> };

const getEyeDropper = (): EyeDropperConstructor | null =>
  typeof window !== 'undefined' && 'EyeDropper' in window
    ? (window as unknown as { EyeDropper: EyeDropperConstructor }).EyeDropper
    : null;

// Support never changes at runtime; the server snapshot is `false` so the
// button only appears after hydration instead of causing a mismatch.
const subscribeNoop = () => () => {};
const useEyeDropperSupported = () => useSyncExternalStore(subscribeNoop, () => getEyeDropper() !== null, () => false);


export type ColorPickerProps = {
  value: string;
  onChange: (hex: string) => void;
  /** Show a hex text field below the rails (commits on Enter/blur). Off by
   * default — hosts like InputColor already have their own hex input. */
  hexInput?: boolean;
  /** Show an eyedropper button that picks a color from anywhere on screen.
   * On by default; hidden automatically in browsers without the EyeDropper
   * API (currently Firefox and Safari). */
  eyeDropper?: boolean;
  /** Accessible label / tooltip of the eyedropper button. Defaults to the `colorPicker.eyeDropper` message. */
  eyeDropperLabel?: string;
};

/* The bare HSV picker panel (saturation/value surface + hue and brightness
 * rails). InputColor wraps it in a popover; it also works standalone inside
 * any popover/panel of your own. */
export const ColorPicker = (props: ColorPickerProps) => {
  const {
    value,
    onChange,
    hexInput = false,
    eyeDropper = true,
    eyeDropperLabel: eyeDropperLabelProp,
  } = props;
  const { messages } = useLocale();
  const eyeDropperLabel = eyeDropperLabelProp ?? messages.colorPicker.eyeDropper;
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(value) ?? [0, 0, 1]);
  const lastEmittedRef = useRef<string>(hsvToHex(hsv[0], hsv[1], hsv[2]));
  const [hexFocused, setHexFocused] = useState(false);
  const [hexText, setHexText] = useState('');
  const [picking, setPicking] = useState(false);
  const showEyeDropper = useEyeDropperSupported() && eyeDropper;

  useEffect(() => {
    if ((value || '').toUpperCase() === lastEmittedRef.current) return;
    const parsed = hexToHsv(value);
    if (parsed) setHsv(parsed);
  }, [value]);

  const updateHsv = (next: HSV) => {
    setHsv(next);
    const hex = hsvToHex(next[0], next[1], next[2]);
    lastEmittedRef.current = hex;
    // Rail drags don't blur the hex field (the panel's mousedown guard keeps
    // focus), so a focused field follows the drag instead of going stale.
    setHexText(hex);
    onChange(hex);
  };

  const [h, s, v] = hsv;
  const hueOnly = hsvToHex(h, 1, 1);
  const brightnessMax = hsvToHex(h, s, 1);
  const currentColor = hsvToHex(h, s, v);

  const commitHex = () => {
    const formatted = formatHex(hexText);
    const parsed = formatted ? hexToHsv(formatted) : null;
    if (formatted && parsed) {
      setHexText(formatted);
      updateHsv(parsed);
    } else {
      setHexText(currentColor);
    }
  };

  const handlePickFromScreen = async () => {
    const EyeDropper = getEyeDropper();
    if (!EyeDropper || picking) return;
    setPicking(true);
    try {
      const { sRGBHex } = await new EyeDropper().open();
      const formatted = formatHex(sRGBHex);
      const parsed = formatted ? hexToHsv(formatted) : null;
      if (parsed) updateHsv(parsed);
    } catch {
      // Rejected when the user cancels (Escape) — keep the current color.
    } finally {
      setPicking(false);
    }
  };

  const svDrag = usePointerDrag((cx, cy, rect) => {
    updateHsv([h, clamp01((cx - rect.left) / rect.width), 1 - clamp01((cy - rect.top) / rect.height)]);
  });
  const hueDrag = usePointerDrag((cx, _cy, rect) => {
    updateHsv([clamp01((cx - rect.left) / rect.width) * 360, s, v]);
  });
  const brightnessDrag = usePointerDrag((cx, _cy, rect) => {
    updateHsv([h, s, clamp01((cx - rect.left) / rect.width)]);
  });

  return (
    <div
      className={ 'mat:flex mat:flex-col mat:gap-3' }
      style={ { width: 220, userSelect: 'none' } }
      onMouseDown={ (e) => e.preventDefault() }
    >
      <div
        className={ 'mat:relative mat:w-full' }
        style={ {
          height: 160,
          touchAction: 'none',
          cursor: 'crosshair',
        } }
        { ...svDrag.bind }
      >
        <div
          className={ 'mat:absolute mat:inset-0 mat:rounded-[var(--border-radius-control-inner)] mat:overflow-hidden mat:border-[length:var(--border-width-input)] color-picker-surface' }
          style={ { backgroundColor: hueOnly } }
        >
          <div
            className={ 'mat:absolute mat:inset-0 mat:pointer-events-none' }
            style={ { background: SV_SATURATION_GRADIENT } }
          />
          <div
            className={ 'mat:absolute mat:inset-0 mat:pointer-events-none' }
            style={ { background: SV_VALUE_GRADIENT } }
          />
        </div>
        <motion.div
          className={ 'mat:absolute mat:pointer-events-none mat:border-1 mat:border-white' }
          style={ {
            left: `${ s * 100 }%`,
            top: `${ (1 - v) * 100 }%`,
            boxShadow: THUMB_SHADOW,
            backgroundColor: currentColor,
          } }
          initial={ thumbAnimate(false) }
          animate={ thumbAnimate(svDrag.isDragging) }
          transition={ THUMB_SPRING }
        />
      </div>

      <div className={ 'mat:flex mat:flex-row mat:items-center mat:gap-3' }>
        { showEyeDropper && (
          // Two rails plus their gap are 36px tall — the button matches.
          <button
            type={ 'button' }
            title={ eyeDropperLabel }
            aria-label={ eyeDropperLabel }
            aria-pressed={ picking }
            onClick={ handlePickFromScreen }
            className={ classNames(
              'mat:inline-flex mat:shrink-0 mat:items-center mat:justify-center mat:h-9 mat:w-9 mat:m-0 mat:p-0 mat:border-[length:var(--border-width-input)] button-white button-ring mat:shadow-[var(--shadow-control)] mat:rounded-[var(--border-radius-control-inner)] mat:cursor-pointer mat:ring-0 mat:hover:ring-[length:var(--control-ring-width)] mat:active:ring-[length:var(--control-ring-width-active)] mat:focus:outline-none mat:focus-visible:ring-[length:var(--control-ring-width)] mat:transition-all mat:duration-[var(--control-transition-duration)]',
              picking && 'mat:ring-[length:var(--control-ring-width)]',
            ) }
          >
            <IconColorPicker className={ sizeIconClasses.sm }/>
          </button>
        ) }
        <div className={ 'mat:flex mat:flex-col mat:gap-3 mat:flex-1 mat:min-w-0' }>
          <div
            className={ 'mat:relative mat:w-full mat:rounded-[var(--border-radius-control-inner)]' }
            style={ {
              height: 12,
              background: HUE_GRADIENT,
              touchAction: 'none',
              cursor: 'ew-resize',
            } }
            { ...hueDrag.bind }
          >
            <motion.div
              className={ 'mat:absolute mat:pointer-events-none mat:border-1 mat:border-white' }
              style={ {
                top: '50%',
                left: `${ (h / 360) * 100 }%`,
                backgroundColor: hueOnly,
                boxShadow: THUMB_SHADOW,
              } }
              initial={ thumbAnimate(false) }
              animate={ thumbAnimate(hueDrag.isDragging) }
              transition={ THUMB_SPRING }
            />
          </div>

          <div
            className={ 'mat:relative mat:w-full mat:rounded-[var(--border-radius-control-inner)]' }
            style={ {
              height: 12,
              background: `linear-gradient(to right, #000, ${ brightnessMax })`,
              touchAction: 'none',
              cursor: 'ew-resize',
            } }
            { ...brightnessDrag.bind }
          >
            <motion.div
              className={ 'mat:absolute mat:pointer-events-none mat:border-1 mat:border-white' }
              style={ {
                top: '50%',
                left: `${ v * 100 }%`,
                backgroundColor: currentColor,
                boxShadow: THUMB_SHADOW,
              } }
              initial={ thumbAnimate(false) }
              animate={ thumbAnimate(brightnessDrag.isDragging) }
              transition={ THUMB_SPRING }
            />
          </div>
        </div>
      </div>

      { hexInput && (
        // The panel-level onMouseDown preventDefault() (drag focus guard)
        // would also block focusing this field — stop it from bubbling.
        <div onMouseDown={ (e) => e.stopPropagation() }>
          <Input
            size={ 'sm' }
            placeholder={ '#RRGGBB' }
            spellCheck={ false }
            value={ hexFocused ? hexText : currentColor }
            onFocus={ (e) => {
              setHexFocused(true);
              setHexText(currentColor);
              e.target.select();
            } }
            onChange={ (e) => setHexText(e.target.value) }
            onBlur={ () => {
              commitHex();
              setHexFocused(false);
            } }
            onKeyDown={ (e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitHex();
              }
            } }
          />
        </div>
      ) }
    </div>
  );
};
