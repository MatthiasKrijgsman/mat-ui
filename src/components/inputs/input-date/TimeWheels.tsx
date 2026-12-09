import * as React from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, type MotionValue, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { classNames } from "@/util/classnames.util.ts";
import { clampDate, type DateLabels, makeDate } from "@/util/date.util.ts";


export type TimeWheelsProps = {
  value: Date | null;
  onChange: (value: Date) => void;
  min?: Date;
  max?: Date;
  minuteStep?: number;
  labels: DateLabels;
}

type TimeWheelProps = {
  label: string;
  options: number[];
  /** Null while there is no time yet: the wheel rests on its first option, shown as unselected. */
  value: number | null;
  isDisabled: (option: number) => boolean;
  onChange: (option: number) => void;
}

/*
 * The wheel is a drum seen from the side. Options sit STEP radians apart on
 * its surface and are drawn where that surface projects onto the screen:
 * moved by the sine of their angle, squashed and faded by its cosine. All of
 * it is measured in option heights, so the drum scales with
 * --calendar-cell-size and nothing here needs a pixel.
 */
const STEP = Math.PI / 9;
// Makes neighbours at the front of the drum sit exactly one option apart
const RADIUS = 1 / Math.sin(STEP);
// Options drawn either side of the middle; the ones beyond a quarter turn are out of sight
const REACH = 5;
// The wheel's height in options — the drum's diameter (2 × RADIUS ≈ 5.85) rounded up
const WHEEL_OPTIONS = 6;

const SPIN = { type: 'spring', stiffness: 210, damping: 26 } as const;
// Keeps up with the mouse wheel without bouncing
const FOLLOW = { type: 'spring', stiffness: 520, damping: 46 } as const;
// How far a flick carries, in seconds of its release speed
const FLICK_CARRY = 0.22;
const FLICK_MAX_SPEED = 60;
const WHEEL_SETTLE_MS = 130;
// Options the wheel rolls through as the picker opens
const INTRO_TURN = 2;
const DRAG_THRESHOLD_PX = 4;

const mod = (value: number, length: number) => ((value % length) + length) % length;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const angleAt = (distance: number) => clamp(distance * STEP, -Math.PI / 2, Math.PI / 2);
const projectY = (distance: number) => `${ RADIUS * Math.sin(angleAt(distance)) * 100 }%`;
const projectScale = (distance: number) => Math.cos(angleAt(distance));
const projectOpacity = (distance: number) => Math.cos(angleAt(distance)) ** 1.5;

const optionText = 'mat:flex mat:items-center mat:justify-center mat:text-[length:var(--font-size-calendar-cell)] mat:font-[number:var(--font-weight-calendar-cell)] mat:font-[family-name:var(--font-family-numeric)] mat:tabular-nums';
const lensFrame = 'mat:absolute mat:top-1/2 mat:-translate-y-1/2 mat:h-[var(--calendar-cell-size)] mat:rounded-[var(--border-radius-calendar-cell)] mat:pointer-events-none';


type WheelOptionProps = {
  /** Where the wheel is turned to. */
  offset: MotionValue<number>;
  /** This option's place on the wheel; it is in the middle when `offset` equals it. */
  position: number;
  id?: string;
  role?: React.AriaRole;
  'aria-selected'?: boolean;
  'aria-disabled'?: boolean;
  className?: string;
  children: React.ReactNode;
}

const WheelOption = (props: WheelOptionProps) => {
  const { offset, position, className, children, ...rest } = props;
  const y = useTransform(offset, (latest) => projectY(position - latest));
  const scaleY = useTransform(offset, (latest) => projectScale(position - latest));
  const opacity = useTransform(offset, (latest) => projectOpacity(position - latest));
  return (
    <motion.div { ...rest } className={ classNames(optionText, className) } style={ { y, scaleY, opacity } }>
      { children }
    </motion.div>
  );
};


const TimeWheel = (props: TimeWheelProps) => {
  const { label, options, value, isDisabled, onChange } = props;

  const count = options.length;
  // A handful of options would only repeat themselves around the drum
  const loop = count > WHEEL_OPTIONS;
  const valueIndex = Math.max(0, value === null ? 0 : options.indexOf(value));

  /* A position is a whole number of options turned; on a looping wheel every `count` positions show the same option. */
  const indexAt = (position: number) => loop ? mod(position, count) : position;
  const exists = (position: number) => loop || (position >= 0 && position < count);
  /* The position showing `index` that takes the shortest turn from `from`. */
  const positionOf = (index: number, from: number) => {
    if (!loop) return index;
    const base = Math.round(from);
    const half = Math.floor(count / 2);
    return base + mod(index - mod(base, count) + half, count) - half;
  };

  const id = useId();
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const offset = useMotionValue(valueIndex - INTRO_TURN);
  // The option in the middle; the wheel only re-renders when another one takes its place
  const [middle, setMiddle] = useState(valueIndex - INTRO_TURN);
  useMotionValueEvent(offset, 'change', (latest) => setMiddle(Math.round(latest)));

  // Where the wheel is heading, which is ahead of `offset` while it turns
  const target = useRef(valueIndex);
  const spin = useRef<{ stop: () => void } | null>(null);
  const drag = useRef<{ startY: number; startOffset: number; optionHeight: number; middleY: number; moved: boolean; samples: { time: number; y: number }[] } | null>(null);
  const wheel = useRef<{ ideal: number; timer: number } | null>(null);

  const turnTo = (position: number, transition: typeof SPIN | typeof FOLLOW = SPIN, velocity?: number) => {
    spin.current?.stop();
    if (reduceMotion) {
      offset.set(position);
      return;
    }
    spin.current = animate(offset, position, velocity === undefined ? transition : { ...transition, velocity });
  };

  /* The nearest position to `ideal` that holds an option that can be picked. */
  const snap = (ideal: number): number | null => {
    const base = Math.round(ideal);
    const toward = ideal >= base ? 1 : -1;
    for (let distance = 0; distance <= count; distance++) {
      for (const position of distance === 0 ? [base] : [base + toward * distance, base - toward * distance]) {
        if (exists(position) && !isDisabled(options[indexAt(position)])) return position;
      }
    }
    return null;
  };

  /* Brings the wheel to rest on the option nearest `ideal` and reports it. */
  const settle = (ideal: number, velocity?: number) => {
    const position = snap(ideal) ?? target.current;
    target.current = position;
    turnTo(position, SPIN, velocity);
    const option = options[indexAt(position)];
    if (option !== value) onChange(option);
  };

  // Follow the value when it changes from outside: typed into the field, or clamped to min / max
  const optionsKey = options.join(',');
  const synced = useRef({ optionsKey, valueIndex });
  useEffect(() => {
    const previous = synced.current;
    synced.current = { optionsKey, valueIndex };
    if (previous.optionsKey !== optionsKey) {
      // Other options: the positions mean something else now, so there is nothing to turn from
      spin.current?.stop();
      target.current = valueIndex;
      offset.set(valueIndex);
    } else if (previous.valueIndex !== valueIndex && indexAt(target.current) !== valueIndex) {
      target.current = positionOf(valueIndex, target.current);
      turnTo(target.current);
    }
  });

  // Rolls into place as the picker opens. Before paint, so reduced motion never shows the wheel off its value
  useLayoutEffect(() => {
    turnTo(target.current);
    return () => {
      spin.current?.stop();
      if (wheel.current) window.clearTimeout(wheel.current.timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── pointer ── */

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    // Catches a wheel that is still turning
    spin.current?.stop();
    drag.current = {
      startY: event.clientY,
      startOffset: offset.get(),
      optionHeight: rect.height / WHEEL_OPTIONS,
      middleY: rect.top + rect.height / 2,
      moved: false,
      samples: [{ time: event.timeStamp, y: event.clientY }],
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state) return;
    const distance = event.clientY - state.startY;
    if (!state.moved && Math.abs(distance) < DRAG_THRESHOLD_PX) return;
    state.moved = true;
    const next = state.startOffset - distance / state.optionHeight;
    offset.set(loop ? next : clamp(next, -0.35, count - 0.65));
    // The last tenth of a second gives the speed the wheel is let go at
    state.samples.push({ time: event.timeStamp, y: event.clientY });
    while (state.samples.length > 2 && event.timeStamp - state.samples[0].time > 100) state.samples.shift();
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state) return;
    drag.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);

    if (!state.moved) {
      // A press without a drag picks the option under it: undo the projection to find which
      const lift = clamp((event.clientY - state.middleY) / (state.optionHeight * RADIUS), -1, 1);
      settle(offset.get() + Math.asin(lift) / STEP);
      return;
    }
    const first = state.samples[0];
    const elapsed = (event.timeStamp - first.time) / 1000;
    const speed = elapsed > 0 ? clamp(-(event.clientY - first.y) / state.optionHeight / elapsed, -FLICK_MAX_SPEED, FLICK_MAX_SPEED) : 0;
    settle(offset.get() + speed * FLICK_CARRY, speed);
  };

  const handlePointerCancel = () => {
    if (!drag.current) return;
    drag.current = null;
    settle(offset.get());
  };

  /* ── mouse wheel ── */

  const handleWheel = (event: WheelEvent) => {
    event.preventDefault();
    const root = rootRef.current;
    if (!root || drag.current) return;
    const optionHeight = root.getBoundingClientRect().height / WHEEL_OPTIONS;
    const distance = event.deltaMode === 1 ? event.deltaY * optionHeight : event.deltaY;
    // A trackpad sends a stream of small moves, a mouse wheel one large one per notch — which turns a single option
    const turned = clamp(distance / (optionHeight * 2), -1, 1);
    if (wheel.current) window.clearTimeout(wheel.current.timer);
    let ideal = (wheel.current?.ideal ?? target.current) + turned;
    if (!loop) ideal = clamp(ideal, 0, count - 1);
    turnTo(ideal, FOLLOW);
    wheel.current = {
      ideal,
      timer: window.setTimeout(() => {
        wheel.current = null;
        latestSettle.current(ideal);
      }, WHEEL_SETTLE_MS),
    };
  };

  // The listeners below outlive a render, so they reach the current handlers through refs
  const latestWheel = useRef(handleWheel);
  const latestSettle = useRef(settle);
  useEffect(() => {
    latestWheel.current = handleWheel;
    latestSettle.current = settle;
  });

  // React listens to `wheel` passively, which cannot stop the page from scrolling along
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const listener = (event: WheelEvent) => latestWheel.current(event);
    root.addEventListener('wheel', listener, { passive: false });
    return () => root.removeEventListener('wheel', listener);
  }, []);

  /* ── keyboard ── */

  const handleKeyDown = (event: React.KeyboardEvent) => {
    let position: number | null = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      // The next option that way that can be picked
      for (let distance = 1; distance <= count && position === null; distance++) {
        const candidate = target.current + direction * distance;
        if (exists(candidate) && !isDisabled(options[indexAt(candidate)])) position = candidate;
      }
    } else if (event.key === 'Home' || event.key === 'End') {
      const enabled = options.map((_, index) => index).filter((index) => !isDisabled(options[index]));
      if (enabled.length > 0) position = positionOf(event.key === 'Home' ? enabled[0] : enabled[enabled.length - 1], target.current);
    } else {
      return;
    }
    event.preventDefault();
    if (position !== null) settle(position);
  };

  const positions = Array.from({ length: REACH * 2 + 1 }, (_, i) => middle - REACH + i).filter(exists);
  const pad = (option: number) => String(option).padStart(2, '0');

  return (
    <div
      ref={ rootRef }
      role={ 'listbox' }
      aria-label={ label }
      aria-activedescendant={ `${ id }-${ middle }` }
      tabIndex={ 0 }
      onPointerDown={ handlePointerDown }
      onPointerMove={ handlePointerMove }
      onPointerUp={ handlePointerUp }
      onPointerCancel={ handlePointerCancel }
      onKeyDown={ handleKeyDown }
      className={ 'time-wheel mat:relative mat:h-[calc(var(--calendar-cell-size)_*_6)] mat:w-[calc(var(--calendar-cell-size)_+_0.25rem)] mat:cursor-grab mat:active:cursor-grabbing mat:touch-none mat:select-none mat:rounded-[var(--border-radius-calendar-cell)] mat:ring-0 mat:focus:outline-none mat:focus-visible:ring-[length:var(--control-ring-width)] mat:transition-shadow mat:duration-[var(--control-transition-duration-fast)]' }
    >
      { positions.map((position) => {
        const option = options[indexAt(position)];
        return (
          <WheelOption
            key={ position }
            id={ `${ id }-${ position }` }
            role={ 'option' }
            aria-selected={ value !== null && option === value }
            aria-disabled={ isDisabled(option) || undefined }
            offset={ offset }
            position={ position }
            className={ classNames(
              'time-wheel-option mat:absolute mat:inset-x-0 mat:top-1/2 mat:-mt-[calc(var(--calendar-cell-size)_/_2)] mat:h-[var(--calendar-cell-size)]',
              isDisabled(option) && 'time-wheel-option-disabled',
            ) }
          >
            { pad(option) }
          </WheelOption>
        );
      }) }
      {/* The window onto the lens: the same options again, in the lens' colour, clipped to it */ }
      <div
        aria-hidden={ true }
        className={ classNames(
          lensFrame,
          'time-wheel-lens-text mat:inset-x-0 mat:z-[2] mat:overflow-hidden',
          value === null && 'time-wheel-lens-text-empty',
        ) }
      >
        { positions.filter((position) => Math.abs(position - middle) <= 1).map((position) => (
          <WheelOption key={ position } offset={ offset } position={ position } className={ 'mat:absolute mat:inset-0' }>
            { pad(options[indexAt(position)]) }
          </WheelOption>
        )) }
      </div>
    </div>
  );
};


/*
 * The hour and minute wheels beside the calendar of InputDateTime. Both turn
 * behind one lens — the bar across the middle that holds the selected time.
 * The lens is opaque and sits between the wheels' options (below it) and
 * their lens windows (above it), which is what turns the digits passing
 * through it to the selected colour — and tucks a wheel's focus ring behind it.
 */
export const TimeWheels = (props: TimeWheelsProps) => {
  const { value, onChange, min, max, minuteStep = 5, labels } = props;

  const base = value ?? new Date();
  const hours = value ? value.getHours() : null;
  const minutes = value ? value.getMinutes() : null;
  const at = (h: number, m: number) => makeDate(base.getFullYear(), base.getMonth(), base.getDate(), h, m);

  const hourOptions = Array.from({ length: 24 }, (_, h) => h);
  const step = Math.max(1, Math.floor(minuteStep));
  const minuteOptions = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
  // A typed minute that is off the step still gets an option to rest on
  if (minutes !== null && !minuteOptions.includes(minutes)) {
    minuteOptions.push(minutes);
    minuteOptions.sort((a, b) => a - b);
  }

  const outOfRange = (from: Date, to: Date) => (!!max && from.getTime() > max.getTime()) || (!!min && to.getTime() < min.getTime());

  return (
    <div className={ 'calendar-divider mat:flex mat:flex-row mat:items-center mat:border-l-[length:var(--border-width-input)] mat:ml-2 mat:pl-2' }>
      <div className={ 'mat:relative mat:isolate mat:flex mat:flex-row mat:items-center' }>
        <div aria-hidden={ true } className={ classNames(lensFrame, 'time-wheel-lens mat:inset-x-0 mat:z-[1]', value === null && 'time-wheel-lens-empty') }/>
        <TimeWheel
          label={ labels.hours }
          options={ hourOptions }
          value={ hours }
          isDisabled={ (h) => outOfRange(at(h, 0), at(h, 59)) }
          onChange={ (h) => onChange(clampDate(at(h, minutes ?? 0), min, max)) }
        />
        <div
          aria-hidden={ true }
          className={ classNames(
            optionText,
            'time-wheel-lens-text mat:relative mat:z-[2] mat:w-3 mat:pointer-events-none mat:select-none',
            value === null && 'time-wheel-lens-text-empty',
          ) }
        >
          :
        </div>
        <TimeWheel
          label={ labels.minutes }
          options={ minuteOptions }
          value={ minutes }
          isDisabled={ (m) => outOfRange(at(hours ?? 0, m), at(hours ?? 0, m)) }
          onChange={ (m) => onChange(at(hours ?? 0, m)) }
        />
      </div>
    </div>
  );
};
