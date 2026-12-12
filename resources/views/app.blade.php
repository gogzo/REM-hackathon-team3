<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="robots" content="noindex, nofollow">
        <meta name="theme-color" content="#F0EEE7" media="(prefers-color-scheme: light)">
        <meta name="theme-color" content="#08111F" media="(prefers-color-scheme: dark)">
        {{-- Apply the saved theme before the first paint, so there is no flash. --}}
        <script>
            try {
                var theme = localStorage.getItem('rem-theme');
                if (theme === 'light' || theme === 'dark') document.documentElement.setAttribute('data-theme', theme);
            } catch (e) {}
        </script>
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=geologica:200,300,400,500,600|martian-mono:400,500&display=swap" rel="stylesheet">
        @viteReactRefresh
        @vite('resources/js/app.jsx')
        @inertiaHead
    </head>
    <body class="bg-bg font-sans text-ink antialiased">
        @inertia
    </body>
</html>
