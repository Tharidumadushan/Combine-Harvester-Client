// components/Harvester/AddEdit/ui/MapPicker.tsx
"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  GoogleMap,
  Marker,
  useJsApiLoader,
  StandaloneSearchBox,
} from "@react-google-maps/api";
import { MapPin, Search, Loader2, X, Check } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LatLng {
  lat: number;
  lng: number;
}

interface MapPickerProps {
  label: string;
  sub: string;
  value: LatLng | null;
  onChange: (coords: LatLng) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

// Sri Lanka center — map opens here when no value is set
const SRI_LANKA_CENTER: LatLng = { lat: 7.8731, lng: 80.7718 };

const LIBRARIES: ("places")[] = ["places"];

const MAP_STYLES = [
  // Subtle desaturated style that matches Aswenna's earthy palette
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "transit", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#b3d1e8" }] },
  { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#e8f0d8" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
];

// ─── Reverse geocoder helper ──────────────────────────────────────────────────

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const res  = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
    );
    const data = await res.json();
    return data.results?.[0]?.formatted_address ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

// ─── Map modal (the actual picker UI) ────────────────────────────────────────

const MapModal: React.FC<{
  title: string;
  initial: LatLng | null;
  onConfirm: (coords: LatLng, address: string) => void;
  onClose: () => void;
}> = ({ title, initial, onConfirm, onClose }) => {
  const [pin, setPin]         = useState<LatLng | null>(initial);
  const [address, setAddress] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const mapRef                = useRef<google.maps.Map | null>(null);
  const searchBoxRef          = useRef<google.maps.places.SearchBox | null>(null);

  // When user clicks the map — drop a pin and reverse geocode
  const handleMapClick = useCallback(async (e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return;
    const coords = { lat: e.latLng.lat(), lng: e.latLng.lng() };
    setPin(coords);
    setLoading(true);
    const addr = await reverseGeocode(coords.lat, coords.lng);
    setAddress(addr);
    setLoading(false);
  }, []);

  // When user selects from the Places search box
  const handlePlacesChanged = useCallback(() => {
    const places = searchBoxRef.current?.getPlaces();
    if (!places?.length) return;
    const place = places[0];
    if (!place.geometry?.location) return;
    const coords = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    };
    setPin(coords);
    setAddress(place.formatted_address ?? "");
    mapRef.current?.panTo(coords);
    mapRef.current?.setZoom(15);
  }, []);

  const handleConfirm = () => {
    if (pin) onConfirm(pin, address);
  };

  return (
    // Full-screen overlay
    <div className="fixed inset-0 z-50 flex flex-col bg-black/50" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white w-full max-w-lg mx-auto mt-auto rounded-t-2xl overflow-hidden flex flex-col" style={{ height: "85vh" }}>

        {/* Modal header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#3B6D11] shrink-0">
          <div className="flex items-center gap-2">
            <MapPin size={14} className="text-[#EAF3DE]" />
            <p className="text-sm font-medium text-[#EAF3DE]">{title}</p>
          </div>
          <button onClick={onClose} className="text-[#EAF3DE]/70 hover:text-[#EAF3DE]">
            <X size={18} />
          </button>
        </div>

        {/* Search box */}
        <div className="px-3 py-2.5 border-b border-gray-100 shrink-0">
          <StandaloneSearchBox
            onLoad={(ref) => { searchBoxRef.current = ref; }}
            onPlacesChanged={handlePlacesChanged}
          >
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Search a location in Sri Lanka…"
                className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400"
              />
            </div>
          </StandaloneSearchBox>
        </div>

        {/* Map — fills remaining space */}
        <div className="flex-1 relative">
          <GoogleMap
            mapContainerStyle={{ width: "100%", height: "100%" }}
            center={initial ?? SRI_LANKA_CENTER}
            zoom={initial ? 14 : 8}
            options={{
              styles: MAP_STYLES,
              disableDefaultUI: false,
              zoomControl: true,
              streetViewControl: false,
              mapTypeControl: false,
              fullscreenControl: false,
            }}
            onLoad={(map) => { mapRef.current = map; }}
            onClick={handleMapClick}
          >
            {pin && <Marker position={pin} />}
          </GoogleMap>

          {/* Tap-to-pin instruction overlay */}
          {!pin && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 text-[11px] text-gray-600 shadow-sm pointer-events-none">
              Tap anywhere to drop a pin
            </div>
          )}
        </div>

        {/* Bottom bar — shows address + confirm */}
        <div className="px-4 py-3 border-t border-gray-100 bg-white shrink-0">
          {pin ? (
            <div className="mb-3">
              {loading ? (
                <div className="flex items-center gap-2 text-[11px] text-gray-400">
                  <Loader2 size={11} className="animate-spin" /> Fetching address…
                </div>
              ) : (
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  <span className="font-medium text-gray-900">📍 </span>{address}
                </p>
              )}
              <p className="text-[10px] text-gray-400 mt-0.5">
                {pin.lat.toFixed(6)}° N, {pin.lng.toFixed(6)}° E
              </p>
            </div>
          ) : (
            <p className="text-[11px] text-gray-400 mb-3 italic">
              No location selected yet — tap the map to place a pin.
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onClose}
              className="py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={!pin || loading}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#3B6D11] text-[#EAF3DE] text-sm font-medium disabled:opacity-40 hover:bg-[#2f5a0e] transition-colors"
            >
              <Check size={14} /> Confirm location
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

// ─── MapPicker — the trigger tile that opens the modal ────────────────────────

export const MapPicker: React.FC<MapPickerProps> = ({
  label, sub, value, onChange,
}) => {
  const [open, setOpen]       = useState(false);
  const [address, setAddress] = useState<string>("");

  // Load the Maps JS API once at the app level — useJsApiLoader is safe to
  // call in multiple components; the SDK is only downloaded once.
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    libraries: LIBRARIES,
  });

  // Reverse geocode the initial value when the component mounts (edit mode)
  useEffect(() => {
    if (value && !address) {
      reverseGeocode(value.lat, value.lng).then(setAddress);
    }
  }, [value]);

  const handleConfirm = (coords: LatLng, addr: string) => {
    onChange(coords);
    setAddress(addr);
    setOpen(false);
  };

  return (
    <>
      {/* Trigger tile */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full bg-gray-50 border border-gray-200 rounded-xl h-36 flex flex-col items-center justify-center gap-2 hover:border-[#C0DD97] transition-colors"
      >
        {value ? (
          <div className="text-center px-4">
            <div className="w-8 h-8 rounded-full bg-[#EAF3DE] flex items-center justify-center mx-auto mb-1.5">
              <MapPin size={14} className="text-[#3B6D11]" />
            </div>
            <p className="text-xs font-medium text-[#27500A]">Location pinned</p>
            {address && (
              <p className="text-[10px] text-gray-500 mt-0.5 leading-tight px-2 line-clamp-2">
                {address}
              </p>
            )}
            <p className="text-[10px] text-[#3B6D11] mt-1">Tap to repin</p>
          </div>
        ) : (
          <>
            <div className="w-9 h-9 rounded-full bg-[#EAF3DE] flex items-center justify-center">
              {isLoaded
                ? <MapPin size={16} className="text-[#3B6D11]" />
                : <Loader2 size={16} className="text-[#3B6D11] animate-spin" />}
            </div>
            <p className="text-xs font-medium text-gray-600">{label}</p>
            <p className="text-[10px] text-gray-400">{sub}</p>
          </>
        )}
      </button>

      {/* Map modal */}
      {open && isLoaded && (
        <MapModal
          title={label}
          initial={value}
          onConfirm={handleConfirm}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};