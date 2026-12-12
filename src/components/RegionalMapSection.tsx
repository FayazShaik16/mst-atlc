"use client";

import { useState } from "react";
import { MapPin, Info } from "lucide-react";
import {
  REGION_CITIES,
  WHY_COME_TOGETHER,
  type CityNode,
} from "@/data/siteContent";
import { Reveal } from "./Reveal";

export function RegionalMapSection() {
  const [selectedCity, setSelectedCity] = useState<CityNode>(
    REGION_CITIES.find((c) => c.id === "visakhapatnam") ?? REGION_CITIES[0]
  );

  return (
    <section id="region" className="bg-[#F8FAFC] py-16 sm:py-24 border-y border-[#F1F3F5]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#0569A0]">
            Regional Connectivity
          </p>
          <h2 className="mt-2 text-2xl sm:text-4xl font-normal tracking-tight text-[#111111]">
            Two states. One leadership family.
          </h2>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#595959]">
            Connecting active community leaders across Andhra Pradesh and Telangana.
            Example city markers illustrate regional presence and do not imply appointed coordinators.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 items-start">
          {/* Interactive AP & Telangana Blue Atmospheric Map Card */}
          <Reveal className="lg:col-span-7">
            <div className="rounded-[28px] aeline-blue-card p-5 sm:p-7 text-white shadow-[0_20px_50px_-15px_rgba(8,127,193,0.35)]">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/20">
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="inline-flex items-center gap-1.5 text-white">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FFFFFF]" />
                    Telangana
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-white">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D5FF63]" />
                    Andhra Pradesh
                  </span>
                </div>
                <span className="text-[11px] text-white/80">
                  Tap any city to inspect
                </span>
              </div>

              <div className="relative mx-auto mt-4 max-w-[440px]">
                <svg
                  viewBox="0 0 400 440"
                  role="img"
                  aria-label="Map of Telangana and Andhra Pradesh showing example community cities"
                  className="w-full h-auto select-none"
                >
                  {/* Telangana Region Outline */}
                  <path
                    d="M 78 72 L 138 42 L 195 55 L 235 88 L 222 135 L 185 168 L 145 188 L 102 184 L 74 148 L 68 106 Z"
                    fill="rgba(255, 255, 255, 0.18)"
                    stroke="#FFFFFF"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />
                  {/* Andhra Pradesh Region Outline */}
                  <path
                    d="M 235 88 L 285 95 L 365 130 L 348 168 L 298 195 L 254 226 L 226 268 L 214 335 L 198 386 L 152 396 L 118 352 L 82 308 L 74 252 L 102 184 L 145 188 L 185 168 L 222 135 Z"
                    fill="rgba(213, 255, 99, 0.16)"
                    stroke="#D5FF63"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                  />

                  {/* Subtle Connection Lines */}
                  {REGION_CITIES.map((city) => {
                    const vizag = REGION_CITIES.find((c) => c.id === "visakhapatnam");
                    if (!vizag || city.id === "visakhapatnam") return null;
                    return (
                      <line
                        key={`line-${city.id}`}
                        x1={city.x}
                        y1={city.y}
                        x2={vizag.x}
                        y2={vizag.y}
                        stroke="rgba(255,255,255,0.28)"
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />
                    );
                  })}

                  <text
                    x="130"
                    y="88"
                    textAnchor="middle"
                    className="fill-white/80 text-[10px] font-medium uppercase tracking-widest"
                  >
                    Telangana
                  </text>
                  <text
                    x="220"
                    y="282"
                    textAnchor="middle"
                    className="fill-[#D5FF63]/90 text-[10px] font-medium uppercase tracking-widest"
                  >
                    Andhra Pradesh
                  </text>

                  {REGION_CITIES.map((city) => {
                    const isSelected = selectedCity.id === city.id;
                    const isVizag = city.id === "visakhapatnam";
                    const pinColor = isVizag ? "#D5FF63" : "#FFFFFF";

                    return (
                      <g
                        key={city.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`${city.name}, ${city.state}`}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedCity(city)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedCity(city);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        <circle cx={city.x} cy={city.y} r="18" fill="transparent" />
                        {isSelected && (
                          <circle
                            cx={city.x}
                            cy={city.y}
                            r="13"
                            fill={pinColor}
                            opacity="0.32"
                          />
                        )}
                        <circle
                          cx={city.x}
                          cy={city.y}
                          r={isSelected ? 6.5 : 5}
                          fill={pinColor}
                          stroke="#087FC1"
                          strokeWidth="2"
                        />
                        <text
                          x={city.x}
                          y={city.y - 11}
                          textAnchor="middle"
                          className={`text-[10px] ${isSelected ? "fill-white font-semibold" : "fill-white/85 font-normal"
                            }`}
                        >
                          {city.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Tappable City Chips */}
              <div className="mt-4 flex flex-wrap gap-2">
                {REGION_CITIES.map((city) => {
                  const active = selectedCity.id === city.id;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => setSelectedCity(city)}
                      className={`min-h-[40px] rounded-full px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${active
                          ? "bg-[#D5FF63] text-[#111111]"
                          : "border border-white/30 bg-white/15 text-white hover:bg-white/25"
                        }`}
                    >
                      {city.name}
                    </button>
                  );
                })}
              </div>

              {/* Selected City Details */}
              <div className="mt-4 rounded-2xl border border-white/25 bg-white/15 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#D5FF63]" aria-hidden="true" />
                    <span className="text-sm font-medium text-white">
                      {selectedCity.name}
                    </span>
                  </div>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-normal text-white">
                    {selectedCity.state}
                  </span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-white/90">
                  {selectedCity.note}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Right Column: Why Come Together */}
          <div className="lg:col-span-5 space-y-3.5">
            <Reveal>
              <h3 className="text-xl sm:text-2xl font-normal tracking-tight text-[#111111]">
                Why come together?
              </h3>
              <p className="mt-1 text-sm text-[#595959]">
                Five practical reasons leaders across both states are connecting directly.
              </p>
            </Reveal>

            {WHY_COME_TOGETHER.map((reason, idx) => (
              <Reveal key={reason.title} delay={idx * 0.05}>
                <div className="rounded-[20px] border border-[#111111]/8 bg-[#FFFFFF] p-4 sm:p-5">
                  <h4 className="text-base font-medium text-[#111111]">
                    {reason.title}
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#595959]">
                    {reason.description}
                  </p>
                </div>
              </Reveal>
            ))}

            <div className="flex items-start gap-2.5 rounded-2xl bg-[#F1F3F5] p-3.5 text-xs text-[#111111]">
              <Info className="h-4 w-4 shrink-0 text-[#0569A0] mt-0.5" aria-hidden="true" />
              <span>
                City labels represent example community locations across AP &amp; Telangana and do
                not indicate formal chapters or appointed regional coordinators.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
