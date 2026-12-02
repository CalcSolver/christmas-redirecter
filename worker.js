const CHRISTMAS_URL = "https://christmas.hjass2865.workers.dev/";

export default {
  async fetch(request) {
    const incoming = new URL(request.url);
    const target = new URL(CHRISTMAS_URL);

    // Preserve path and query parameters if visiting a sub-path on the old worker
    if (incoming.pathname && incoming.pathname !== "/") {
      const basePath = target.pathname.replace(/\/+$/, "");
      const subPath = incoming.pathname.replace(/^\/+/, "");
      target.pathname = `${basePath}/${subPath}`;
    }
    target.search = incoming.search;

    const location = target.toString();

    // Support clients expecting a standard HTTP redirect and browsers/fetch callers
    if (request.headers.get("Accept")?.includes("application/json")) {
      return new Response(JSON.stringify({ redirect: location }), {
        status: 302,
        headers: {
          Location: location,
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }

    return new Response(
      `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="refresh" content="0;url=${location}" />
  <title>Redirecting...</title>
  <script>
    window.location.replace(${JSON.stringify(location)} + window.location.hash);
  </script>
</head>
<body>
  <p>Redirecting to <a href="${location}">${location}</a>...</p>
</body>
</html>`,
      {
        status: 302,
        headers: {
          Location: location,
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        }
      }
    );
  }
};
