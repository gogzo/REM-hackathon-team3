<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="robots" content="noindex, nofollow">
        <meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)">
        <meta name="theme-color" content="#161616" media="(prefers-color-scheme: dark)">
        {{-- Apply the saved theme before the first paint, so there is no flash. --}}
        <script>
            try {
                var theme = localStorage.getItem('rem-theme');
                if (theme === 'light' || theme === 'dark') document.documentElement.setAttribute('data-theme', theme);
            } catch (e) {}
        </script>
        {{-- Manrope is served from this site (see resources/css/app.css); fetch it alongside the scripts, so the
             first paint already uses it and nothing reflows when it arrives. --}}
        <link rel="preload" as="font" type="font/woff2" crossorigin href="{{ Vite::asset('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2') }}">
        <link rel="preload" as="font" type="font/woff2" crossorigin href="{{ Vite::asset('node_modules/@fontsource-variable/manrope/files/manrope-cyrillic-wght-normal.woff2') }}">
        @viteReactRefresh
        {{-- The current page's code is fetched together with the app, not only after the app has started. --}}
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        <link rel="preconnect" href="https://images.unsplash.com">
        @inertiaHead
    </head>
    <body class="bg-bg font-sans text-ink antialiased">
        {{-- The same markup as @inertia (this app has no SSR), but with the page data as plain UTF-8: escaped
             Cyrillic doubled its size. JSON_HEX_TAG keeps a "</script>" inside the data from closing the tag. --}}
        <script data-page="app" type="application/json">{!! json_encode($page, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) !!}</script><div id="app"></div>
    </body>
</html>
