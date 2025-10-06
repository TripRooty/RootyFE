/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,ts,tsx}', './app/**/*.{js,ts,tsx}', './app/**/**/*.{js,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        paperThin:      ["Paperlogy-Thin"],
        paperXLight:    ["Paperlogy-ExtraLight"],
        paperLight:     ["Paperlogy-Light"],
        paper:          ["Paperlogy-Regular"],
        paperMedium:    ["Paperlogy-Medium"],
        paperSemiBold:  ["Paperlogy-SemiBold"],
        paperBold:      ["Paperlogy-Bold"],
        paperXBold:     ["Paperlogy-ExtraBold"],
        paperBlack:     ["Paperlogy-Black"],
      },
      colors: {
        point: "#5B85EE",
      }
    },
  },
  plugins: [],
};
