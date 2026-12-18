This source mirrors the React SDK candidate from kismet-tech/Kismet-SDK#785.
Use the React package exports instead once published. Keep the existing
property fixture as the fallback. Allow https://maps.kismet.travel in frame-src.
Only pass the public property projection. The Worker at /v1/explore controls
the map. The host retains the dialog, links and guest data. For local testing
only, NEXT_PUBLIC_KISMET_MAP_TEST_ORIGIN accepts an HTTP 127.0.0.1 port.
