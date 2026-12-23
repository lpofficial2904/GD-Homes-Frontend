# Current-location address fallback

The reported screenshot occurs after valid device coordinates are acquired but reverse geocoding supplies only a city. The previous code rejected that result as a location failure. City-only results now retain a city-level match and no invented neighbourhood. If address lookup fails or times out after GPS success, the shared session remains ready with Current location and the actual device point; nearby search continues and the UI explains the unavailable address. Permission/GPS failures remain errors. The backend lookup is capped at five seconds within the overall address lookup deadline so device-side fallback gets time to run.

29 geolocation/session tests, frontend ESLint and production build passed. The live site was not accessible through the web browsing tool, so live device behavior and production backend geocoder configuration have not been verified. No production deployment or environment change was made.
