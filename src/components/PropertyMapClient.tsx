"use client";

import { useEffect, useRef, useCallback } from "react";

interface Property {
  id: string;
  price: string;
  location: string;
  statusLabel: string;
  status: string;
  lat: number;
  lng: number;
}

interface Props {
  properties: Property[];
  activeId: string | null;
  onMarkerClick: (id: string) => void;
}

function makeIconHtml(active: boolean) {
  const size = active ? 44 : 36;
  const bg = active ? "#2C2825" : "#B8956A";
  const border = active ? "#B8956A" : "#FFFCF8";
  return `<div style="
    width:${size}px;height:${size}px;
    background:${bg};
    border:2.5px solid ${border};
    border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    box-shadow:0 2px 10px rgba(44,40,37,0.4);
    transition:all 0.25s ease;
  "><div style="
    position:absolute;inset:0;
    display:flex;align-items:center;justify-content:center;
    transform:rotate(45deg);
    font-family:sans-serif;font-size:${active ? 10 : 9}px;
    color:${active ? "#B8956A" : "#FFFCF8"};
    font-weight:700;letter-spacing:0.02em;
  ">$</div></div>`;
}

export default function PropertyMapClient({ properties, activeId, onMarkerClick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);
  const markersRef = useRef<Record<string, unknown>>({});

  const updateMarker = useCallback((L: typeof import("leaflet"), id: string, active: boolean) => {
    const marker = markersRef.current[id] as import("leaflet").Marker | undefined;
    if (!marker) return;
    const size = active ? 44 : 36;
    marker.setIcon(
      L.divIcon({
        className: "",
        iconAnchor: [size / 2, size],
        html: makeIconHtml(active),
      })
    );
    if (active) {
      (marker as import("leaflet").Marker).setZIndexOffset(1000);
    } else {
      (marker as import("leaflet").Marker).setZIndexOffset(0);
    }
  }, []);

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    import("leaflet").then((L) => {
      if (!containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: [37.745, -122.44],
        zoom: 12,
        scrollWheelZoom: false,
        zoomControl: true,
      });

      L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution: "&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors",
          maxZoom: 19,
        }
      ).addTo(map);

      const statusColors: Record<string, { bg: string; color: string }> = {
        "sold":        { bg: "#2C2825", color: "#B8956A" },
        "sold-over":   { bg: "#B8956A", color: "#2C2825" },
        "in-contract": { bg: "#8B6F47", color: "#F5F0EB" },
        "active":      { bg: "#15803D", color: "#FFFFFF" },
        "pending":     { bg: "#6B7280", color: "#FFFFFF" },
      };

      properties.forEach((p) => {
        if (!p.lat || !p.lng) return;
        const marker = L.marker([p.lat, p.lng], {
          icon: L.divIcon({
            className: "",
            iconAnchor: [18, 36],
            html: makeIconHtml(false),
          }),
        }).addTo(map);

        const sc = statusColors[p.status] || statusColors["sold"];
        const popupHtml = `
          <div style="
            font-family:system-ui,sans-serif;
            min-width:160px;
            padding:0;
            border-radius:0;
          ">
            <div style="
              background:${sc.bg};
              color:${sc.color};
              font-size:9px;
              letter-spacing:0.18em;
              text-transform:uppercase;
              font-weight:600;
              padding:5px 10px;
            ">${p.statusLabel}</div>
            <div style="padding:10px 12px 12px;">
              <div style="
                font-size:20px;
                font-weight:400;
                color:#2C2825;
                line-height:1.1;
                margin-bottom:4px;
                font-family:Georgia,serif;
              ">${p.price}</div>
              <div style="
                font-size:10px;
                letter-spacing:0.1em;
                text-transform:uppercase;
                color:#6B6560;
                font-weight:300;
              ">${p.location}</div>
            </div>
          </div>`;

        const popup = L.popup({
          closeButton: true,
          className: "property-popup",
          offset: [0, -38],
          maxWidth: 220,
          minWidth: 180,
        }).setContent(popupHtml);

        marker.bindPopup(popup);
        marker.on("click", () => {
          onMarkerClick(p.id);
        });
        markersRef.current[p.id] = marker;
      });

      mapRef.current = map;
    });

    return () => {
      if (mapRef.current) {
        (mapRef.current as import("leaflet").Map).remove();
        mapRef.current = null;
        markersRef.current = {};
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // React to activeId changes
  useEffect(() => {
    if (!mapRef.current) return;
    import("leaflet").then((L) => {
      properties.forEach((p) => {
        updateMarker(L, p.id, p.id === activeId);
      });
      if (activeId) {
        const p = properties.find((x) => x.id === activeId);
        if (p) {
          (mapRef.current as import("leaflet").Map).flyTo([p.lat, p.lng], 14, { duration: 0.8 });
        }
      }
    });
  }, [activeId, properties, updateMarker]);

  return <div ref={containerRef} style={{ height: "100%", width: "100%" }} />;
}
