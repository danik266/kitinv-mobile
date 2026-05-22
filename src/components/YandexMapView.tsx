import React, { useRef, useEffect } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

interface YandexMapViewProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  markers?: Array<{
    id: string;
    lat: number;
    lng: number;
    title: string;
    description?: string;
  }>;
  userLocation?: { lat: number; lng: number } | null;
  routeCoords?: Array<[number, number]>;
  onMarkerPress?: (id: string) => void;
  apiKey?: string;
}

export function YandexMapView({
  center = { lat: 43.2389, lng: 76.9096 },
  zoom = 15,
  markers = [],
  userLocation,
  routeCoords = [],
  onMarkerPress,
  apiKey = 'f9a94f55-338d-435c-a699-16ed84a56c34', // Default from web project
}: YandexMapViewProps) {
  const webViewRef = useRef<WebView>(null);

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <script src="https://api-maps.yandex.ru/2.1/?apikey=${apiKey}&lang=ru_RU" type="text/javascript"></script>
      <style>
        body, html, #map { width: 100%; height: 100%; margin: 0; padding: 0; }
        .user-location-marker {
          width: 12px; height: 12px; background: #2182FC; border: 2px solid white;
          border-radius: 50%; box-shadow: 0 0 10px rgba(33,130,252,0.5);
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script type="text/javascript">
        let myMap;
        let routeLine;
        let userMarker;
        let placemarks = {};

        ymaps.ready(init);

        function init() {
          myMap = new ymaps.Map("map", {
            center: [${center.lat}, ${center.lng}],
            zoom: ${zoom},
            controls: []
          });

          updateMarkers(${JSON.stringify(markers)});
          updateUserLocation(${JSON.stringify(userLocation)});
          updateRoute(${JSON.stringify(routeCoords)});
        }

        function updateMarkers(markers) {
          if (!myMap) return;
          
          // Clear old markers
          Object.values(placemarks).forEach(p => myMap.geoObjects.remove(p));
          placemarks = {};

          markers.forEach(m => {
            const p = new ymaps.Placemark([m.lat, m.lng], {
              balloonContentHeader: m.title,
              balloonContentBody: m.description || ''
            }, {
              preset: 'islands#blueIcon'
            });

            p.events.add('click', function() {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'markerPress', id: m.id }));
            });

            myMap.geoObjects.add(p);
            placemarks[m.id] = p;
          });
        }

        function updateUserLocation(loc) {
          if (!myMap) return;
          if (userMarker) myMap.geoObjects.remove(userMarker);
          if (!loc) return;

          userMarker = new ymaps.Placemark([loc.lat, loc.lng], {}, {
            preset: 'islands#blueCircleDotIcon'
          });
          myMap.geoObjects.add(userMarker);
        }

        function updateRoute(coords) {
          if (!myMap) return;
          if (routeLine) myMap.geoObjects.remove(routeLine);
          if (!coords || coords.length === 0) return;

          routeLine = new ymaps.Polyline(coords, {}, {
            strokeColor: "#007AFF",
            strokeWidth: 6,
            strokeOpacity: 0.85
          });
          myMap.geoObjects.add(routeLine);
          
          // Auto-zoom to route
          myMap.setBounds(routeLine.geometry.getBounds());
        }

        // Listen for updates from RN
        window.addEventListener('message', function(e) {
          const data = JSON.parse(e.data);
          if (data.type === 'updateMarkers') updateMarkers(data.markers);
          if (data.type === 'updateUserLocation') updateUserLocation(data.userLocation);
          if (data.type === 'updateRoute') updateRoute(data.routeCoords);
          if (data.type === 'setCenter') myMap.setCenter(data.center, data.zoom || 15);
        });
      </script>
    </body>
    </html>
  `;

  useEffect(() => {
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'updateMarkers', markers }));
    }
  }, [markers]);

  useEffect(() => {
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'updateUserLocation', userLocation }));
    }
  }, [userLocation]);

  useEffect(() => {
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'updateRoute', routeCoords }));
    }
  }, [routeCoords]);

  useEffect(() => {
    if (webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'setCenter', center, zoom }));
    }
  }, [center.lat, center.lng, zoom]);

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webview}
        onMessage={(event) => {
          const data = JSON.parse(event.nativeEvent.data);
          if (data.type === 'markerPress' && onMarkerPress) {
            onMarkerPress(data.id);
          }
        }}
        onShouldStartLoadWithRequest={(request) => {
          // Prevent the webview from trying to open external apps/schemes that it doesn't support
          if (request.url.startsWith('http://') || request.url.startsWith('https://')) {
            return true;
          }
          return false;
        }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        renderLoading={() => <ActivityIndicator style={StyleSheet.absoluteFill} size="large" color="#2182FC" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
  },
});
