import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Compass, ExternalLink, MapPin } from 'lucide-react';

interface CivicMapProps {
  onSelectLocation?: (locationLabel: string) => void;
}

interface VerifiedOffice {
  id: string;
  name: string;
  shortLabel: string;
  lat: number;
  lng: number;
  address: string;
  helpline: string;
  url: string;
  scope: string;
  color: string;
}

// Verified civic headquarters coordinates (researched 2026-12-20)
const VERIFIED_OFFICES: VerifiedOffice[] = [
  {
    id: 'kmc',
    name: 'Kolkata Municipal Corporation (KMC) HQ',
    shortLabel: 'KMC',
    lat: 22.5614,
    lng: 88.3512,
    address: '5, S. N. Banerjee Road, Kolkata – 700013',
    helpline: 'Toll-Free: 1800-345-3375 · WhatsApp: +91 83359 88888',
    url: 'https://kmc.wb.gov.in',
    scope: 'Kolkata Municipal Wards (1–144)',
    color: '#0c2340',
  },
  {
    id: 'ndita',
    name: 'NDITA — Nabadiganta Bhavan (Salt Lake Sector V)',
    shortLabel: 'NDITA',
    lat: 22.5746,
    lng: 88.4341,
    address: 'GN-20, Sector-V, Salt Lake, Kolkata – 700091',
    helpline: 'Phone: +91 33 2357 0703 · info@ndita.org',
    url: 'https://ndita.org/',
    scope: 'Salt Lake Sector V (IT Township)',
    color: '#0d6e66',
  },
  {
    id: 'bmc',
    name: 'Bidhannagar Municipal Corporation (Poura Bhawan)',
    shortLabel: 'BMC',
    lat: 22.5844,
    lng: 88.4125,
    address: 'FD-415A, Sector-III, Salt Lake City, Kolkata – 700106',
    helpline: 'Grievance Helpline: 062922 34126',
    url: 'https://bmcwbgov.in/',
    scope: 'Salt Lake Residential (Sectors I–III) & BMC Wards 1–41',
    color: '#1d4ed8',
  },
];

function estimateJurisdictionFromCoords(lat: number, lng: number) {
  // Approximate bounding box for Salt Lake Sector V IT Hub
  if (lat >= 22.565 && lat <= 22.586 && lng >= 88.425 && lng <= 88.445) {
    return {
      label: 'Salt Lake Sector V, Kolkata (verify NDITA boundary)',
      authority: 'Likely NDITA (ndita.org)',
    };
  }
  // Approximate bounding box for residential Salt Lake (Sectors I–III)
  if (lat >= 22.565 && lat <= 22.605 && lng >= 88.395 && lng <= 88.425) {
    return {
      label: 'Salt Lake / Bidhannagar, Kolkata (verify BMC ward)',
      authority: 'Likely Bidhannagar Municipal Corporation (bmcwbgov.in)',
    };
  }
  // Core Kolkata area
  if (lat >= 22.45 && lat <= 22.64 && lng >= 88.28 && lng <= 88.41) {
    return {
      label: `Kolkata (${lat.toFixed(4)}, ${lng.toFixed(4)}) — verify KMC ward`,
      authority: 'Likely Kolkata Municipal Corporation (kmc.wb.gov.in)',
    };
  }
  return {
    label: `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    authority: 'Outside core Kolkata — verify your local municipality portal',
  };
}

export function CivicMap({ onSelectLocation }: CivicMapProps) {
  const mapElRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pinRef = useRef<L.CircleMarker | null>(null);

  const [selectedPoint, setSelectedPoint] = useState<{
    lat: number;
    lng: number;
    label: string;
    authority: string;
  } | null>(null);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [22.5726, 88.392],
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    VERIFIED_OFFICES.forEach((office) => {
      const marker = L.circleMarker([office.lat, office.lng], {
        radius: 9,
        fillColor: office.color,
        color: '#ffffff',
        weight: 2.5,
        fillOpacity: 0.95,
      }).addTo(map);

      marker.bindPopup(
        `<div style="font-family:system-ui,sans-serif;min-width:210px;line-height:1.4">
          <div style="font-weight:700;color:#0c2340;font-size:13px;margin-bottom:3px">${office.name}</div>
          <div style="font-size:11px;color:#475569;margin-bottom:4px">${office.scope}</div>
          <div style="font-size:11px;color:#1e293b;margin-bottom:3px">${office.address}</div>
          <div style="font-size:11px;color:#0d6e66;margin-bottom:6px">${office.helpline}</div>
          <a href="${office.url}" target="_blank" rel="noreferrer" style="font-size:11px;font-weight:600;color:#0d6e66;text-decoration:underline">Open Official Portal &rarr;</a>
        </div>`
      );
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      const est = estimateJurisdictionFromCoords(lat, lng);
      setSelectedPoint({ lat, lng, ...est });

      if (pinRef.current) {
        pinRef.current.setLatLng([lat, lng]);
      } else {
        pinRef.current = L.circleMarker([lat, lng], {
          radius: 7,
          fillColor: '#d97706',
          color: '#ffffff',
          weight: 2,
          fillOpacity: 0.9,
        }).addTo(map);
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      pinRef.current = null;
    };
  }, []);

  const focusOffice = (office: VerifiedOffice) => {
    mapRef.current?.setView([office.lat, office.lng], 14, { animate: true });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs">
        <div className="flex items-start gap-2.5">
          <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#0d6e66]" />
          <div>
            <div className="font-semibold text-[#0c2340]">
              Open-Source Civic Jurisdiction Map (Leaflet + OpenStreetMap)
            </div>
            <p className="text-slate-600">
              Click any verified authority pin for contacts, or click anywhere on the map to
              estimate the likely Greater Kolkata authority. No private citizen locations are shown.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
          Free OpenStreetMap · No API Key
        </span>
      </div>

      {/* Office Quick Focus Cards */}
      <div className="grid gap-3 md:grid-cols-3">
        {VERIFIED_OFFICES.map((office) => (
          <div
            key={office.id}
            className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => focusOffice(office)}
                className="inline-flex items-center gap-1.5 font-bold text-[#0c2340] hover:text-[#0d6e66] cursor-pointer text-left"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: office.color }}
                />
                {office.shortLabel} Headquarters
              </button>
              <a
                href={office.url}
                target="_blank"
                rel="noreferrer"
                className="text-[#0d6e66] hover:underline inline-flex items-center gap-0.5"
              >
                Portal <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="text-[11px] text-slate-600">{office.scope}</div>
            <div className="text-[11px] text-slate-500">{office.address}</div>
          </div>
        ))}
      </div>

      {/* Map Container */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div ref={mapElRef} className="h-[420px] w-full" aria-label="Civic jurisdiction map" />
      </div>

      {/* Selected Point Feedback */}
      {selectedPoint && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between text-xs">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <div className="font-bold text-amber-950">{selectedPoint.authority}</div>
              <div className="text-amber-900">
                {selectedPoint.label} — estimate only; verify exact ward/sector boundary officially.
              </div>
            </div>
          </div>
          {onSelectLocation && (
            <button
              type="button"
              onClick={() => onSelectLocation(selectedPoint.label)}
              className="shrink-0 rounded-lg bg-[#0c2340] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#173963] cursor-pointer"
            >
              Use Location in Civic Assistant
            </button>
          )}
        </div>
      )}
    </div>
  );
}
