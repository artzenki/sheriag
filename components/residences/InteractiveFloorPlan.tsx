'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Bath,
  BedDouble,
  Compass,
  Maximize2,
  MousePointerClick,
  X,
} from 'lucide-react';
import {
  FLOOR_PLAN_VIEWBOX,
  SHERIAG_FLOORS,
  SHERIAG_TYPICAL_UNITS,
  type FloorUnitShape,
  type UnitStatus,
} from '@/data/floorPlans';
import type { Locale } from '@/i18n/routing';
import { Button } from '@/components/ui/Button';
import { SpaciazEyebrow } from '@/components/ui/Section';
import { cn } from '@/lib/utils';

interface InteractiveFloorPlanProps {
  locale: Locale;
  residenceSlug?: string;
  embedded?: boolean;
}

const copyByLocale = {
  sq: {
    eyebrow: 'Eksplorues Interaktiv',
    title: 'Gjeni banesën tuaj ideale.',
    subtitle:
      'Zgjidhni katin, kaloni kursorin mbi çdo banesë për të parë detajet dhe klikoni për planimetrinë e plotë ose kërkesë oferte.',
    hoverHint: 'Kaloni kursorin për të eksploruar',
    floorLabel: 'Kati',
    available: 'E Lirë',
    reserved: 'E Rezervuar',
    sold: 'E Shitur',
    area: 'Sipërfaqja',
    rooms: 'Dhoma Gjumi',
    bathrooms: 'Banjo',
    orientation: 'Orientimi',
    status: 'Statusi',
    clickPrompt: 'Kliko',
    roomsShort: (n: number) => `${n}+1`,
    requestQuote: 'Kërko Ofertë për këtë Banesë',
    close: 'Mbyll',
    availableCount: (n: number, total: number) => `${n} nga ${total} banesa të lira`,
    unitDetails: 'Detajet e Banesës',
  },
  mk: {
    eyebrow: 'Интерактивен Преглед',
    title: 'Пронајдете го вашиот идеален стан.',
    subtitle:
      'Изберете кат, поминете со глувчето врз секој стан за детали и кликнете за целосен преглед или барање понуда.',
    hoverHint: 'Поминете со глувчето за преглед',
    floorLabel: 'Кат',
    available: 'Слободен',
    reserved: 'Резервиран',
    sold: 'Продаден',
    area: 'Површина',
    rooms: 'Спални',
    bathrooms: 'Бањи',
    orientation: 'Ориентација',
    status: 'Статус',
    clickPrompt: 'Кликни',
    roomsShort: (n: number) => `${n}+1`,
    requestQuote: 'Побарај Понуда за овој Стан',
    close: 'Затвори',
    availableCount: (n: number, total: number) => `${n} од ${total} слободни станови`,
    unitDetails: 'Детали за Станот',
  },
  en: {
    eyebrow: 'Interactive Explorer',
    title: 'Find your perfect apartment.',
    subtitle:
      'Pick a floor, hover any residence to see its details, then click to inspect the unit and request a direct offer.',
    hoverHint: 'Hover to explore',
    floorLabel: 'Floor',
    available: 'Available',
    reserved: 'Reserved',
    sold: 'Sold',
    area: 'Area',
    rooms: 'Bedrooms',
    bathrooms: 'Bathrooms',
    orientation: 'Orientation',
    status: 'Status',
    clickPrompt: 'Click',
    roomsShort: (n: number) => `${n}BR`,
    requestQuote: 'Request Offer for this Unit',
    close: 'Close',
    availableCount: (n: number, total: number) => `${n} of ${total} units available`,
    unitDetails: 'Apartment Details',
  },
} as const;

const statusConfig: Record<
  UnitStatus,
  {
    fillHover: string;
    fillIdle: string;
    strokeHover: string;
    strokeIdle: string;
    badgeBg: string;
    textAccent: string;
    dotBg: string;
  }
> = {
  available: {
    fillHover: 'rgba(16, 185, 129, 0.30)',
    fillIdle: 'rgba(16, 185, 129, 0.08)',
    strokeHover: '#10B981',
    strokeIdle: 'rgba(16, 185, 129, 0.55)',
    badgeBg: 'bg-emerald-500 text-white',
    textAccent: 'text-emerald-600',
    dotBg: 'bg-emerald-500',
  },
  reserved: {
    fillHover: 'rgba(228, 104, 0, 0.32)',
    fillIdle: 'rgba(228, 104, 0, 0.08)',
    strokeHover: '#E46800',
    strokeIdle: 'rgba(228, 104, 0, 0.55)',
    badgeBg: 'bg-brand text-white',
    textAccent: 'text-brand',
    dotBg: 'bg-brand',
  },
  sold: {
    fillHover: 'rgba(225, 29, 72, 0.28)',
    fillIdle: 'rgba(225, 29, 72, 0.10)',
    strokeHover: '#E11D48',
    strokeIdle: 'rgba(225, 29, 72, 0.45)',
    badgeBg: 'bg-rose-600 text-white',
    textAccent: 'text-rose-600',
    dotBg: 'bg-rose-600',
  },
};

export function InteractiveFloorPlan({
  locale,
  residenceSlug = 'sheriag-new-residence',
  embedded = false,
}: InteractiveFloorPlanProps) {
  const t = copyByLocale[locale];
  const [selectedFloorIdx, setSelectedFloorIdx] = useState(0);
  const [hoveredUnitId, setHoveredUnitId] = useState<string | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<FloorUnitShape | null>(null);

  const activeFloor = SHERIAG_FLOORS[selectedFloorIdx];

  const getStatus = (unitId: string): UnitStatus =>
    activeFloor.statuses[unitId] || 'available';

  const getStatusLabel = (status: UnitStatus) => {
    if (status === 'available') return t.available;
    if (status === 'reserved') return t.reserved;
    return t.sold;
  };

  const availableUnitsCount = SHERIAG_TYPICAL_UNITS.filter(
    (u) => getStatus(u.id) === 'available'
  ).length;

  const hoveredUnit = hoveredUnitId
    ? SHERIAG_TYPICAL_UNITS.find((u) => u.id === hoveredUnitId) || null
    : null;

  useEffect(() => {
    if (!selectedUnit) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedUnit(null);
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedUnit]);

  /**
   * Computes smart percentage anchor for the floating hover popover card
   * so it stays inside the floor plan frame without clipping at the edges.
   */
  const getPopoverPosition = (unit: FloorUnitShape) => {
    const xPct = (unit.center[0] / FLOOR_PLAN_VIEWBOX.width) * 100;
    const yPct = (unit.center[1] / FLOOR_PLAN_VIEWBOX.height) * 100;

    const placeLeft = xPct > 65;
    const placeAbove = yPct > 62;

    return {
      left: `${xPct}%`,
      top: `${yPct}%`,
      transform: `translate(${placeLeft ? '-106%' : '12%'}, ${placeAbove ? '-92%' : '-8%'})`,
    };
  };

  const content = (
    <>
          {/* Top Header Row — inspired by AEM Residence Explorer */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <SpaciazEyebrow text={t.eyebrow} light />
              <h2 className="font-heading text-[34px] font-bold leading-[1.06] tracking-[-0.03em] text-surface sm:text-[48px] lg:text-[56px]">
                {t.title}
              </h2>
            </div>

            <div className="max-w-md space-y-3.5">
              <p className="text-sm leading-relaxed text-surface/75 sm:text-base">
                {t.subtitle}
              </p>
              <div className="inline-flex items-center gap-2 rounded-full border border-surface/15 bg-surface/5 px-4 py-1.5 font-heading text-[11px] font-semibold uppercase tracking-[0.08em] text-surface/80">
                <MousePointerClick className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                <span>{t.hoverHint}</span>
              </div>
            </div>
          </div>

          {/* Floor Selector + Availability Legend */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 border-y border-surface/10 py-4 sm:flex-row sm:items-center">
            {/* Floor Tabs */}
            <div
              role="tablist"
              aria-label={t.floorLabel}
              className="flex flex-wrap items-center gap-2"
            >
              {SHERIAG_FLOORS.map((floor, idx) => {
                const isActive = idx === selectedFloorIdx;
                return (
                  <button
                    key={floor.floorNumber}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSelectedFloorIdx(idx);
                      setHoveredUnitId(null);
                    }}
                    className={cn(
                      'rounded-full px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                      isActive
                        ? 'bg-brand text-surface shadow-sm'
                        : 'border border-surface/15 bg-surface/5 text-surface/75 hover:border-surface/35 hover:text-surface'
                    )}
                  >
                    {t.floorLabel} {floor.floorNumber}
                  </button>
                );
              })}
            </div>

            {/* Availability Legend & Live Count */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-surface/80">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                {t.available}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand" />
                {t.reserved}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                {t.sold}
              </span>
              <span className="hidden rounded-full bg-surface/10 px-3 py-1 text-[11px] text-surface/90 sm:inline-block">
                {t.availableCount(availableUnitsCount, SHERIAG_TYPICAL_UNITS.length)}
              </span>
            </div>
          </div>

          {/* Interactive Floor Plan Stage */}
          <div className="relative mt-8 overflow-visible rounded-[24px] border border-surface/15 bg-[#1B1E24] p-2 shadow-2xl sm:p-4">
            <div
              className="relative w-full select-none overflow-hidden rounded-[18px] bg-white"
              style={{
                aspectRatio: `${FLOOR_PLAN_VIEWBOX.width} / ${FLOOR_PLAN_VIEWBOX.height}`,
              }}
              onMouseLeave={() => setHoveredUnitId(null)}
            >
              {/* Layer 1: Architectural CAD Base PNG */}
              <Image
                src={activeFloor.image}
                alt={`SHERIAG ${t.floorLabel} ${activeFloor.floorNumber}`}
                fill
                sizes="(max-width: 1400px) 100vw, 1280px"
                priority
                className={cn(
                  'object-contain transition-all duration-300',
                  hoveredUnitId ? 'brightness-[0.82]' : 'brightness-95'
                )}
              />

              {/* Layer 2: Pixel-Aligned Interactive SVG Polygons */}
              <svg
                viewBox={`0 0 ${FLOOR_PLAN_VIEWBOX.width} ${FLOOR_PLAN_VIEWBOX.height}`}
                className="absolute inset-0 z-10 h-full w-full"
                aria-label={`${t.floorLabel} ${activeFloor.floorNumber} floor plan`}
              >
                {SHERIAG_TYPICAL_UNITS.map((unit) => {
                  const status = getStatus(unit.id);
                  const style = statusConfig[status];
                  const isHovered = hoveredUnitId === unit.id;
                  const isDimmed = hoveredUnitId !== null && !isHovered;

                  return (
                    <g key={unit.id}>
                      <polygon
                        points={unit.points}
                        onMouseEnter={() => setHoveredUnitId(unit.id)}
                        onFocus={() => setHoveredUnitId(unit.id)}
                        onClick={() => setSelectedUnit(unit)}
                        tabIndex={0}
                        role="button"
                        aria-label={`${unit.code} - ${unit.areaSqm} m² - ${getStatusLabel(status)}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedUnit(unit);
                          }
                        }}
                        style={{
                          fill: isHovered
                            ? style.fillHover
                            : isDimmed
                              ? 'rgba(22, 25, 31, 0.36)'
                              : style.fillIdle,
                          stroke: isHovered ? style.strokeHover : style.strokeIdle,
                          strokeWidth: isHovered ? 8 : 3,
                          transition: 'all 200ms ease',
                        }}
                        className="cursor-pointer outline-none"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Layer 3: Centered Frosted Unit Pills */}
              <div className="pointer-events-none absolute inset-0 z-20">
                {SHERIAG_TYPICAL_UNITS.map((unit) => {
                  const status = getStatus(unit.id);
                  const style = statusConfig[status];
                  const isHovered = hoveredUnitId === unit.id;
                  const isDimmed = hoveredUnitId !== null && !isHovered;

                  return (
                    <div
                      key={unit.id}
                      style={{
                        left: `${(unit.center[0] / FLOOR_PLAN_VIEWBOX.width) * 100}%`,
                        top: `${(unit.center[1] / FLOOR_PLAN_VIEWBOX.height) * 100}%`,
                      }}
                      className={cn(
                        'absolute -translate-x-1/2 -translate-y-1/2 rounded-xl px-2 py-1 text-center shadow-sm backdrop-blur-md transition-all duration-200 sm:px-3 sm:py-1.5',
                        isHovered
                          ? 'scale-105 bg-white text-ink shadow-lg ring-1 ring-black/10'
                          : isDimmed
                            ? 'bg-white/45 text-ink/55 opacity-60'
                            : 'bg-white/85 text-ink'
                      )}
                    >
                      <div className="font-heading text-[10px] font-bold leading-tight sm:text-xs">
                        {unit.id}
                      </div>
                      <div className="hidden text-[10px] font-medium text-ink-body md:block">
                        {unit.areaSqm} m² · {t.roomsShort(unit.bedrooms)}
                      </div>
                      <div
                        className={cn(
                          'hidden font-heading text-[9px] font-extrabold uppercase tracking-wider sm:block',
                          style.textAccent
                        )}
                      >
                        {getStatusLabel(status)}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Layer 4: Floating Popover Card on Hover (Desktop) */}
              {hoveredUnit && (
                <div
                  style={getPopoverPosition(hoveredUnit)}
                  className="pointer-events-none absolute z-30 hidden w-[265px] rounded-[20px] border border-border/80 bg-white p-4 text-ink shadow-2xl transition-all duration-150 md:block"
                >
                  {(() => {
                    const status = getStatus(hoveredUnit.id);
                    const style = statusConfig[status];
                    return (
                      <>
                        {/* Card Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-heading text-lg font-bold leading-tight text-ink">
                              {hoveredUnit.code}
                            </h3>
                            <p className="mt-0.5 text-xs font-medium text-muted">
                              {t.roomsShort(hoveredUnit.bedrooms)} · {t.floorLabel}{' '}
                              {activeFloor.floorNumber}
                            </p>
                          </div>
                          <span
                            className={cn(
                              'rounded-full px-2.5 py-1 font-heading text-[10px] font-bold uppercase tracking-wider',
                              style.badgeBg
                            )}
                          >
                            {getStatusLabel(status)}
                          </span>
                        </div>

                        {/* 3-Column Metrics Grid */}
                        <div className="mt-3.5 grid grid-cols-3 divide-x divide-border rounded-xl border border-border/70 bg-surface-alt/70 py-2.5 text-center">
                          <div className="px-1.5">
                            <Maximize2
                              className="mx-auto h-3.5 w-3.5 text-brand"
                              aria-hidden="true"
                            />
                            <div className="mt-1 font-heading text-xs font-bold text-ink">
                              {hoveredUnit.areaSqm}m²
                            </div>
                            <div className="text-[9px] font-semibold uppercase tracking-wider text-muted">
                              {t.area}
                            </div>
                          </div>
                          <div className="px-1.5">
                            <BedDouble
                              className="mx-auto h-3.5 w-3.5 text-brand"
                              aria-hidden="true"
                            />
                            <div className="mt-1 font-heading text-xs font-bold text-ink">
                              {hoveredUnit.bedrooms}
                            </div>
                            <div className="text-[9px] font-semibold uppercase tracking-wider text-muted">
                              {t.rooms}
                            </div>
                          </div>
                          <div className="px-1.5">
                            <Bath
                              className="mx-auto h-3.5 w-3.5 text-brand"
                              aria-hidden="true"
                            />
                            <div className="mt-1 font-heading text-xs font-bold text-ink">
                              {hoveredUnit.bathrooms}
                            </div>
                            <div className="text-[9px] font-semibold uppercase tracking-wider text-muted">
                              {t.bathrooms}
                            </div>
                          </div>
                        </div>

                        {/* Footer Status + Click Prompt */}
                        <div className="mt-3 flex items-center justify-between pt-1">
                          <div>
                            <div className="text-[9px] font-semibold uppercase tracking-wider text-muted">
                              {t.status}
                            </div>
                            <div
                              className={cn(
                                'font-heading text-sm font-bold',
                                style.textAccent
                              )}
                            >
                              {getStatusLabel(status)}
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 font-heading text-xs font-bold text-brand">
                            <span>{t.clickPrompt}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Quick Unit Pills (tap-friendly below floor plan) */}
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 md:hidden">
            {SHERIAG_TYPICAL_UNITS.map((unit) => {
              const status = getStatus(unit.id);
              const style = statusConfig[status];
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setSelectedUnit(unit)}
                  className="flex items-center justify-between rounded-xl border border-surface/15 bg-surface/5 px-3 py-2 text-left transition-colors hover:border-brand"
                >
                  <div>
                    <div className="font-heading text-xs font-bold text-surface">
                      {unit.id}
                    </div>
                    <div className="text-[11px] text-surface/65">{unit.areaSqm} m²</div>
                  </div>
                  <span className={cn('h-2.5 w-2.5 rounded-full', style.dotBg)} />
                </button>
              );
            })}
          </div>

      {/* Unit Details Modal on Click */}
      {selectedUnit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="floor-unit-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/80 p-4 backdrop-blur-md sm:p-6"
          onClick={() => setSelectedUnit(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-border bg-surface p-6 text-ink shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const status = getStatus(selectedUnit.id);
              const style = statusConfig[status];
              return (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading text-xs font-bold uppercase tracking-wider text-brand">
                          SHERIAG • {t.floorLabel} {activeFloor.floorNumber}
                        </span>
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider',
                            style.badgeBg
                          )}
                        >
                          {getStatusLabel(status)}
                        </span>
                      </div>
                      <h3
                        id="floor-unit-modal-title"
                        className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                      >
                        {selectedUnit.code}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedUnit(null)}
                      aria-label={t.close}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-alt text-ink transition-colors hover:border-brand hover:bg-brand hover:text-surface"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Highlighted Unit Mini-Map */}
                  <div
                    className="relative mt-5 w-full overflow-hidden rounded-2xl border border-border bg-white"
                    style={{
                      aspectRatio: `${FLOOR_PLAN_VIEWBOX.width} / ${FLOOR_PLAN_VIEWBOX.height}`,
                    }}
                  >
                    <Image
                      src={activeFloor.image}
                      alt={selectedUnit.code}
                      fill
                      sizes="(max-width: 768px) 100vw, 640px"
                      className="object-contain opacity-90"
                    />
                    <svg
                      viewBox={`0 0 ${FLOOR_PLAN_VIEWBOX.width} ${FLOOR_PLAN_VIEWBOX.height}`}
                      className="absolute inset-0 h-full w-full"
                    >
                      {SHERIAG_TYPICAL_UNITS.map((u) => {
                        const isTarget = u.id === selectedUnit.id;
                        return (
                          <polygon
                            key={u.id}
                            points={u.points}
                            style={{
                              fill: isTarget
                                ? style.fillHover
                                : 'rgba(22, 25, 31, 0.45)',
                              stroke: isTarget ? style.strokeHover : 'transparent',
                              strokeWidth: isTarget ? 10 : 0,
                            }}
                          />
                        );
                      })}
                    </svg>
                  </div>

                  {/* Detailed Specs Grid */}
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-2xl border border-border bg-surface-alt p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                        <Maximize2 className="h-3.5 w-3.5 text-brand" />
                        <span>{t.area}</span>
                      </div>
                      <div className="mt-1 font-heading text-lg font-bold text-ink">
                        {selectedUnit.areaSqm} m²
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border bg-surface-alt p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                        <BedDouble className="h-3.5 w-3.5 text-brand" />
                        <span>{t.rooms}</span>
                      </div>
                      <div className="mt-1 font-heading text-lg font-bold text-ink">
                        {selectedUnit.bedrooms} ({t.roomsShort(selectedUnit.bedrooms)})
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border bg-surface-alt p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                        <Bath className="h-3.5 w-3.5 text-brand" />
                        <span>{t.bathrooms}</span>
                      </div>
                      <div className="mt-1 font-heading text-lg font-bold text-ink">
                        {selectedUnit.bathrooms}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border bg-surface-alt p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                        <Compass className="h-3.5 w-3.5 text-brand" />
                        <span>{t.orientation}</span>
                      </div>
                      <div className="mt-1 font-heading text-sm font-bold text-ink">
                        {selectedUnit.orientation[locale]}
                      </div>
                    </div>
                  </div>

                  {/* Modal Actions */}
                  <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
                    <button
                      type="button"
                      onClick={() => setSelectedUnit(null)}
                      className="rounded-full border border-border px-5 py-2.5 font-heading text-sm font-bold text-ink transition-colors hover:border-ink"
                    >
                      {t.close}
                    </button>
                    {status !== 'sold' && (
                      <Button
                        href={`/quote?residence=${residenceSlug}&type=${selectedUnit.typeKey}&unit=${selectedUnit.id}&floor=${activeFloor.floorNumber}`}
                        variant="primary"
                        size="md"
                      >
                        {t.requestQuote}
                      </Button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </>
  );

  if (embedded) {
    return <div>{content}</div>;
  }

  return (
    <section className="px-3 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1680px] overflow-hidden rounded-[32px] bg-surface-dark py-14 text-surface sm:rounded-[48px] sm:py-20">
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {content}
        </div>
      </div>
    </section>
  );
}
