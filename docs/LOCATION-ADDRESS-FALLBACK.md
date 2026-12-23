# Current-location address fallback

The reported screenshot occurs after valid device coordinates are acquired but reverse geocoding supplies only a city. The previous code rejected that result as a location failure. City-only results now retain a city-level match and no invented neighbourhood. If address lookup fails or times out after GPS success, the shared session remains ready with Current location and the actual device point; nearby search continues and the UI explains the unavailable address. Permission/GPS failures remain errors. The backend lookup is capped at five seconds within the overall address lookup deadline so device-side fallback gets time to run.

29 geolocation/session tests, frontend ESLint and production build passed. The live site was not accessible through the web browsing tool, so live device behavior and production backend geocoder configuration have not been verified. No production deployment or environment change was made.

## Precise device acquisition

Browser acquisition continues to request enableHighAccuracy: true and maximumAge: 0, with watchPosition seeking a <=50 m fix for up to 15 seconds. The maximum accepted best reading is now 100 m (previously 500 m); poorer readings require a fresh retry with precise location enabled. The search UI shows the device-reported accuracy and an explicit Check on map link for the actual coordinates. Address/city labels never replace the device search origin. Exact building accuracy cannot be guaranteed by web code. 31 location/session tests pass, covering acquisition options, stale readings, improving fixes, coarse rejection, permission errors and geocoder fallback. A physical phone GPS test and live deployment are still pending.

## Desktop approximate readings

The strict 100 m rejection introduced in the previous revision was too restrictive for desktop location providers. Valid fresh browser readings now retain their actual accuracy after seeking a better fix; permission denial and invalid/stale readings remain errors. Readings over 100 m are explicitly labelled Approximate current location, with no exact street/building/locality claim and an accuracy warning. Device coordinates still drive distance search; Detect retries the native high-accuracy request. This does not turn an approximate provider estimate into GPS precision. 32 location/session tests pass, including coarse-reading acceptance without false address precision.

## Keep the resolved locality visible

For approximate readings, the UI now keeps the reverse-geocoder's actual locality/area name as Near [name], rather than replacing it with a generic Approximate current location label. City-only data remains city-level. Accuracy is still displayed separately, estimated building/street details are suppressed for approximate readings, and the actual device coordinates remain the search origin. Generic text is used only if no provider returns a place name. Added regressions for a 125 m reading, preserved locality and duplicate Near prefixes. 34 location/session tests pass.
