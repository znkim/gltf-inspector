import { useCallback, useRef, useState } from 'react';
import { useViewerStore } from '../../state/viewerStore';
import type { EnvironmentMode } from '../../types/gltf';
import { usePopoverDismiss } from './usePopoverDismiss';

interface EnvironmentOption {
  mode: EnvironmentMode;
  label: string;
  /** CSS background for the swatch; `null` uses the viewer background color. */
  preview: string | null;
}

const thumbnail = (name: string) => `center / cover url("${import.meta.env.BASE_URL}hdri/thumbs/${name}.jpg")`;

const BASIC_ENVIRONMENTS: EnvironmentOption[] = [
  { mode: 'none', label: 'None', preview: null },
  { mode: 'studio', label: 'Studio', preview: 'linear-gradient(#6b7680, #3c4650 52%, #20262d)' },
  { mode: 'day', label: 'Day', preview: 'linear-gradient(#74a8dc, #d7e8f7 52%, #6d8796)' },
  { mode: 'sunset', label: 'Sunset', preview: 'linear-gradient(#2d3350, #f0a35e 52%, #2b1f24)' },
  { mode: 'night', label: 'Night', preview: 'linear-gradient(#0b1021, #24324b 52%, #05070c)' },
  { mode: 'room', label: 'Room', preview: 'linear-gradient(#e9ecee, #aeb4b9 60%, #7d8388)' }
];

const HDRI_ENVIRONMENTS: EnvironmentOption[] = [
  { mode: 'hdri-studio', label: 'Studio', preview: thumbnail('studio_small_08') },
  { mode: 'hdri-interior', label: 'Interior', preview: thumbnail('royal_esplanade') },
  { mode: 'hdri-city', label: 'City', preview: thumbnail('potsdamer_platz') },
  { mode: 'hdri-sky', label: 'Sky', preview: thumbnail('kloofendal_48d_partly_cloudy_puresky') },
  { mode: 'hdri-sunset', label: 'Sunset', preview: thumbnail('venice_sunset') },
  { mode: 'hdri-night', label: 'Night', preview: thumbnail('dikhololo_night') }
];

export function EnvironmentPicker() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const environmentMode = useViewerStore((state) => state.environmentMode);
  const setEnvironmentMode = useViewerStore((state) => state.setEnvironmentMode);
  const exposure = useViewerStore((state) => state.environmentExposure);
  const setExposure = useViewerStore((state) => state.setEnvironmentExposure);
  const rotation = useViewerStore((state) => state.environmentRotation);
  const setRotation = useViewerStore((state) => state.setEnvironmentRotation);
  const blur = useViewerStore((state) => state.backgroundBlur);
  const setBlur = useViewerStore((state) => state.setBackgroundBlur);
  const backgroundColor = useViewerStore((state) => state.backgroundColor);
  const close = useCallback(() => setOpen(false), []);
  usePopoverDismiss(hostRef, open, close);

  const isHdri = HDRI_ENVIRONMENTS.some((option) => option.mode === environmentMode);
  const current = [...BASIC_ENVIRONMENTS, ...HDRI_ENVIRONMENTS].find((option) => option.mode === environmentMode);
  const currentLabel = current ? `${current.label}${isHdri ? ' HDRI' : ''}` : environmentMode;
  const hasBackground = environmentMode !== 'none';
  const adjusted = exposure !== 1 || rotation !== 0 || blur !== 0;

  const renderOptions = (options: EnvironmentOption[]) => (
    <div className="environment-swatches">
      {options.map((option) => (
        <button
          key={option.mode}
          className={option.mode === environmentMode ? 'environment-swatch active' : 'environment-swatch'}
          onClick={() => setEnvironmentMode(option.mode)}
          aria-pressed={option.mode === environmentMode}
        >
          <span className="environment-swatch-preview" style={{ background: option.preview ?? backgroundColor }} />
          {option.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="toolbar-popover-host" ref={hostRef}>
      <button
        className={open ? 'toolbar-combo toolbar-combo-button active' : 'toolbar-combo toolbar-combo-button'}
        onClick={() => setOpen((value) => !value)}
        title="Lighting Environment"
        aria-label="Lighting Environment"
        aria-expanded={open}
      >
        <span className="toolbar-combo-label">Env</span>
        <span className="toolbar-combo-value">{currentLabel}</span>
      </button>
      {open && (
        <div className="toolbar-popover environment-popover" role="dialog" aria-label="Lighting Environment">
          <div className="toolbar-popover-section-title">Basic</div>
          {renderOptions(BASIC_ENVIRONMENTS)}
          <div className="toolbar-popover-section-title">HDRI</div>
          {renderOptions(HDRI_ENVIRONMENTS)}
          <div className="toolbar-popover-section-title">Adjust</div>
          <EnvironmentSlider label="Exposure" min={0.1} max={3} step={0.05} value={exposure} display={exposure.toFixed(2)} onChange={setExposure} />
          <EnvironmentSlider label="Rotation" min={0} max={360} step={5} value={rotation} display={`${rotation}°`} disabled={!hasBackground} onChange={setRotation} />
          <EnvironmentSlider label="Blur" min={0} max={1} step={0.05} value={blur} display={blur.toFixed(2)} disabled={!hasBackground} onChange={setBlur} />
          <button
            className="toolbar-reset-button"
            disabled={!adjusted}
            onClick={() => {
              setExposure(1);
              setRotation(0);
              setBlur(0);
            }}
          >
            Reset Adjustments
          </button>
        </div>
      )}
    </div>
  );
}

function EnvironmentSlider({
  label,
  min,
  max,
  step,
  value,
  display,
  disabled = false,
  onChange
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  display: string;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className={disabled ? 'environment-slider disabled' : 'environment-slider'}>
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        aria-label={`Environment ${label}`}
      />
      <output>{display}</output>
    </label>
  );
}
