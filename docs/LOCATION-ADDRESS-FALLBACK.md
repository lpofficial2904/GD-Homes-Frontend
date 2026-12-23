# Current-location address fallback

The reported screenshot occurs after valid device coordinates are acquired but reverse geocoding supplies only a city. The previous code rejected that result as a location failure. City-only results now retain a city-level match and no invented neighbourhood. If address lookup fails or times out after GPS success, the shared session remains ready with Current location and the actual device point; nearby search continues and the UI explains the unavailable address. Permission/GPS failures remain errors. The backend lookup is capped at five seconds within the overall address lookup deadline so device-side fallback gets time to run.

29 geolocation/session tests, frontend ESLint and production build passed. The live site was not accessible through the web browsing tool, so live device behavior and production backend geocoder configuration have not been verified. No production deployment or environment change was made.

## Precise device acquisition

Browser acquisition continues to request enableHighAccuracy: true and maximumAge: 0, with watchPosition seeking a <=50 m fix for up to 15 seconds. The maximum accepted best reading is now 100 m (previously 500 m); poorer readings require a fresh retry with precise location enabled. The search UI shows the device-reported accuracy and an explicit Check on map link for the actual coordinates. Address/city labels never replace the device search origin. Exact building accuracy cannot be guaranteed by web code. 31 location/session tests pass, covering acquisition options, stale readings, improving fixes, coarse rejection, permission errors and geocoder fallback. A physical phone GPS test and live deployment are still pending.
