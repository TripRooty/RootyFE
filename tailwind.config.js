/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./providers/**/*.{js,jsx,ts,tsx}",
    "./components/**/**/*.{js,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        paperThin: ["Paperlogy-Thin"],
        paperXLight: ["Paperlogy-ExtraLight"],
        paperLight: ["Paperlogy-Light"],
        paper: ["Paperlogy-Regular"],
        paperMedium: ["Paperlogy-Medium"],
        paperSemiBold: ["Paperlogy-SemiBold"],
        paperBold: ["Paperlogy-Bold"],
        paperXBold: ["Paperlogy-ExtraBold"],
        paperBlack: ["Paperlogy-Black"],
      },
      colors: {
        point: "#5B85EE",
        rooty: {
          50: "#FAFAFA",
          100: "#EBEBEB",
          300: "#C2C2C2",
          500: "#999999",
          600: "#666666",
          900: "#333333",
        },
        main: {
          10: "#E7EEFF",
          50: "#A8BEF6",
          100: "#3557AC",
        },
        back: {
          10: "#F6F7FC",
        },
        scrap: {
          100: "#FFD000",
        },
        red: {
          10:"#FF8989",
          200: "#F74B4B",
        },
      },
    },
  },
  plugins: [],
};
