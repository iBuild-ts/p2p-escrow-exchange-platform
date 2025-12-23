/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#050612',
          900: '#0A0C1E',
          800: '#11142E',
        },
        neon: {
          cyan: '#2EF2FF',
          violet: '#7C5CFF',
          green: '#37F6A4',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(46,242,255,0.16), 0 10px 40px rgba(0,0,0,0.55)',
        card: '0 0 0 1px rgba(255,255,255,0.06), 0 24px 80px rgba(0,0,0,0.45)',
      },
      backgroundImage: {
        mesh:
          'radial-gradient(1200px 600px at 20% 10%, rgba(124,92,255,0.25), transparent 55%), radial-gradient(900px 500px at 80% 20%, rgba(46,242,255,0.20), transparent 55%), radial-gradient(900px 500px at 60% 90%, rgba(55,246,164,0.18), transparent 55%)',
      },
    },
  },
  plugins: [],
}
