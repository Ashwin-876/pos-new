/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#10B981', // Emerald 500
                    light: '#D1FAE5',   // Emerald 100
                    dark: '#059669',    // Emerald 600
                },
                secondary: '#64748B', // Slate 500
                success: '#10B981',
                warning: '#F59E0B',
                danger: '#EF4444',
                background: '#FFFFFF', // Pure white
                surface: '#F8FAFC', // Very light grey for backgrounds
                border: '#E2E8F0', // Light grey border
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                soft: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
                card: '0 0 0 1px rgba(0,0,0,0.03), 0 2px 8px rgba(0,0,0,0.04)',
            }
        },
    },
    plugins: [],
}
