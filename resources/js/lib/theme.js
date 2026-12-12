/** Theme preference (system | light | dark), per device. Read before paint by app.blade.php. */
const KEY = 'rem-theme';

export function getTheme() {
    try {
        const v = localStorage.getItem(KEY);
        return v === 'light' || v === 'dark' ? v : 'system';
    } catch {
        return 'system';
    }
}

export function setTheme(value) {
    const root = document.documentElement;
    if (value === 'light' || value === 'dark') root.setAttribute('data-theme', value);
    else root.removeAttribute('data-theme');
    try {
        if (value === 'system') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, value);
    } catch {
        /* storage blocked: the choice lasts for this page only */
    }
}
