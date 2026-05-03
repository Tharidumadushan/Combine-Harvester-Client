'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GoogleMap, useJsApiLoader, DrawingManager, Autocomplete } from '@react-google-maps/api';
import { Loader2, Crosshair, Search, MapPinOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { GeoJSONPolygon } from '@/types/field';
import { StandaloneSearchBox } from '@react-google-maps/api';

interface PaddyMapProps {
    existingPolygon?: GeoJSONPolygon | null;
    onFieldUpdate: (areaAcres: number, geoJson: GeoJSONPolygon) => void;
}

const libraries: ("drawing" | "geometry" | "places")[] = ["drawing", "geometry", "places"];
const SRI_LANKA_CENTER = { lat: 7.8731, lng: 80.7718 };

export default function PaddyMap({ existingPolygon, onFieldUpdate }: PaddyMapProps) {
    const t = useTranslations('Fields');
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string,
        libraries: libraries,
    });

    const mapRef = useRef<google.maps.Map | null>(null);
    const activePolygonRef = useRef<google.maps.Polygon | null>(null);
    const [hasPolygon, setHasPolygon] = useState(false);
    const searchBoxRef = useRef<google.maps.places.SearchBox | null>(null);

    //#region Load Field in Edite Mode
    const onLoad = useCallback((map: google.maps.Map) => {
        mapRef.current = map;
    }, []);

    useEffect(() => {

        // ============================================
        // REQUIRE MAP + EXISTING POLYGON
        // ============================================

        if (
            !mapRef.current ||
            !existingPolygon ||
            existingPolygon.coordinates.length === 0
        ) {
            return;
        }

        // ============================================
        // REMOVE EXISTING POLYGON IF ALREADY EXISTS
        // ============================================

        if (activePolygonRef.current) {

            activePolygonRef.current.setMap(null);

            activePolygonRef.current = null;
        }

        // ============================================
        // CONVERT GEOJSON → GOOGLE MAPS FORMAT
        // GeoJSON = [lng, lat]
        // Google = { lat, lng }
        // ============================================

        const polygonPath =
            existingPolygon.coordinates[0]
                .slice(0, -1) // remove duplicated closing point
                .map(([lng, lat]) => ({
                    lat,
                    lng
                }));

        // ============================================
        // CREATE POLYGON
        // ============================================

        const polygon = new google.maps.Polygon({

            paths: polygonPath,

            fillColor: "#16a34a",
            fillOpacity: 0.4,

            strokeColor: "#16a34a",
            strokeWeight: 2,

            editable: true,
            draggable: true,
        });

        // ============================================
        // DISPLAY POLYGON ON MAP
        // ============================================

        polygon.setMap(mapRef.current);

        // Store reference
        activePolygonRef.current = polygon;

        requestAnimationFrame(() => {
            setHasPolygon(true);
        });
        // ============================================
        // AUTO ZOOM TO POLYGON
        // ============================================

        const bounds = new google.maps.LatLngBounds();

        polygonPath.forEach(coord => {
            bounds.extend(coord);
        });

        mapRef.current.fitBounds(bounds);

        // Prevent zooming too close
        google.maps.event.addListenerOnce(
            mapRef.current,
            'bounds_changed',
            () => {

                if ((mapRef.current?.getZoom() ?? 0) > 18) {
                    mapRef.current?.setZoom(18);
                }
            }
        );

    }, [existingPolygon]);
    //#endregion

    const onSearchBoxLoad = (ref: google.maps.places.SearchBox) => {
        searchBoxRef.current = ref;
    };

    const onPlacesChanged = () => {
        const places = searchBoxRef.current?.getPlaces();
        if (places && places.length > 0) {
            const location = places[0].geometry?.location;
            if (location) {
                mapRef.current?.panTo(location);
                mapRef.current?.setZoom(16);
            }
        }
    };

    //#region Calculate Area and get field
    const onPolygonComplete = (polygon: google.maps.Polygon) => {
        // Check if a polygon already exists
        if (activePolygonRef.current) {
            // Remove the old one so only the NEW one remains
            activePolygonRef.current.setMap(null);
            toast("Previous area replaced", { icon: "ℹ️" });
        }

        // Set the new polygon as active
        activePolygonRef.current = polygon;
        setHasPolygon(true);

        // 1. Get the path (array of coordinates) from the drawn polygon
        const path = polygon.getPath();

        // 2. Extract coordinates into a simple array of {lat, lng}
        const polygonCoords: { lat: number; lng: number }[] = [];
        for (let i = 0; i < path.getLength(); i++) {
            const point = path.getAt(i);
            polygonCoords.push({ lat: point.lat(), lng: point.lng() });
        }

        // 3. Calculate Area using the Google Geometry Library
        // computeArea returns square meters. so convert it to Acres.
        const areaSqm = google.maps.geometry.spherical.computeArea(path);
        const areaAcres = areaSqm / 4046.86;

        // 4. Transform to GeoJSON Format [lng, lat]
        const geoJsonCoords = polygonCoords.map(p => [p.lng, p.lat]);

        // GeoJSON requires the first and last point to be the same to close the ring
        geoJsonCoords.push(geoJsonCoords[0]);

        const geoJsonPolygon = {
            type: "Polygon" as const,
            coordinates: [geoJsonCoords]
        };

        // 5. Send data to the parent (AddEditeField)
        onFieldUpdate(areaAcres, geoJsonPolygon);

        // Optional: Set the polygon to be editable so the farmer can adjust it
        polygon.setOptions({
            editable: true,
            draggable: true
        });

        // Track the active polygon so we can delete it if they redraw
        activePolygonRef.current = polygon;
    };
    //#endregion

    //#region  Automatic "My Location" Feature ---
    const handleMyLocation = () => {
        if (!navigator.geolocation) {
            return toast.error("Geolocation is not supported by your browser");
        }

        toast.loading("Finding your location...", { id: 'geo' });

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const pos = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                mapRef.current?.panTo(pos);
                mapRef.current?.setZoom(17); // Zoom in close to help finding the field
                toast.success("Location found!", { id: 'geo' });
            },
            () => {
                toast.error("Unable to retrieve your location", { id: 'geo' });
            }
        );
    };
    //#endregion


    const handleClearMap = (e?: React.MouseEvent) => {
        if (e) {
            e.preventDefault();
        }

        // REMOVE ACTIVE POLYGON FROM MAP
        if (activePolygonRef.current) {
            activePolygonRef.current.setMap(null);
            activePolygonRef.current = null;
        }

        // RESET PARENT FORM STATE
        onFieldUpdate(0, {
            type: "Polygon",
            coordinates: []
        });

        // RESET LOCAL UI STATE
        setHasPolygon(false);

        toast.success(
            "Map cleared. You can draw a new field."
        );
    };




    if (!isLoaded) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="relative h-full w-full">
            {/* --- Search Box UI --- */}
            <div className="absolute top-4 left-4 z-[10] w-72 sm:w-80">
                <StandaloneSearchBox
                    onLoad={onSearchBoxLoad}
                    onPlacesChanged={onPlacesChanged}
                >
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search town or area..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white border-none rounded-xl shadow-lg outline-none text-sm font-medium"
                        />
                    </div>
                </StandaloneSearchBox>
            </div>

            {/* --- Floating "My Location" Button --- */}
            <button
                onClick={handleMyLocation}
                type="button"
                className="absolute bottom-10 right-20 z-[10] p-3 bg-white text-aswenna-green rounded-full shadow-xl hover:bg-aswenna-green hover:text-white transition-all border border-gray-100"
                title="Go to my current location"
            >
                <Crosshair size={24} />
            </button>

            {/* --- Reset Button --- */}
            {hasPolygon && (
                <button
                    onClick={(e) => { handleClearMap(e) }}
                    className="absolute bottom-10 left-4 z-[10] bg-white text-red-600 px-4 py-2.5 rounded-xl shadow-lg font-bold text-sm flex items-center gap-2"
                    type="button"
                >
                    <MapPinOff size={18} /> Clear Map
                </button>
            )}

            <GoogleMap
                mapContainerStyle={{ width: '100%', height: '100%' }}
                center={SRI_LANKA_CENTER}
                zoom={8}
                onLoad={onLoad}
                options={{
                    mapTypeId: 'hybrid',
                    disableDefaultUI: true, // Clean look for PWA
                    zoomControl: true,
                    fullscreenControl: true,
                }}
            >
                {isLoaded && (
                    <DrawingManager
                        key="drawing-manager"
                        options={{
                            drawingControl: true,
                            drawingControlOptions: {
                                position: google.maps.ControlPosition.BOTTOM_CENTER,
                                drawingModes: [
                                    google.maps.drawing.OverlayType.POLYGON
                                ],
                            },
                            polygonOptions: {
                                fillColor: "#16a34a",
                                fillOpacity: 0.4,
                                strokeColor: "#16a34a",
                                strokeWeight: 2,
                                editable: true,
                            }
                        }}
                        onPolygonComplete={p => onPolygonComplete(p)}
                    />
                )}
            </GoogleMap>
        </div>
    );
}