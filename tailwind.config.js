/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        link: '#0a7ea4',
      },
      fontSize: {
        'default': '16px',
        'subtitle': '20px',
        'title': '32px',
      },
      lineHeight: {
        'default': '24px',
        'title': '32px',
        'link': '30px',
      }
    },
  },
  plugins: [],
}
