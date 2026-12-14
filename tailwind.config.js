// GUIA DE ESTILO (cores): Primary #1B4332, Secondary #7D4F39, Tertiary #A8DADC, Neutral #F8F9F1.
// As escalas 50-950 são variações de claro a escuro de cada cor-chave.
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
      "primary": {
            "50": "#EEFCF6",
            "100": "#D5F6E8",
            "200": "#ADEBD1",
            "300": "#85DBB6",
            "400": "#5EC599",
            "500": "#43A77D",
            "600": "#358362",
            "700": "#22674A",
            "800": "#1B4332",
            "900": "#113224",
            "950": "#0A1F16"
      },
      "secondary": {
            "50": "#FBF2EE",
            "100": "#F5E0D6",
            "200": "#E8C2B0",
            "300": "#D6A289",
            "400": "#BF8164",
            "500": "#A16649",
            "600": "#7D4F39",
            "700": "#5F3C2B",
            "800": "#462C20",
            "900": "#2E1D15",
            "950": "#1C120D"
      },
      "tertiary": {
            "50": "#EEFBFB",
            "100": "#D6F4F5",
            "200": "#A8DADC",
            "300": "#87D6D9",
            "400": "#5FC0C4",
            "500": "#43A3A7",
            "600": "#358083",
            "700": "#157175",
            "800": "#0F5457",
            "900": "#0A3738",
            "950": "#062223"
      },
      "neutral": {
            "50": "#F8F9F1",
            "100": "#EEEEEC",
            "200": "#E2E3DE",
            "300": "#CFD0C8",
            "400": "#ADAEA2",
            "500": "#8B8D7C",
            "600": "#6B6D5F",
            "700": "#4E4F45",
            "800": "#36372F",
            "900": "#20211C",
            "950": "#131311"
      },
      "erro": {
            "50": "#FFEDEA",
            "100": "#FFDAD6",
            "200": "#FFB4AB",
            "600": "#BA1A1A",
            "700": "#93000A",
            "800": "#7A0008",
            "900": "#410002"
      }
},
      fontFamily: {
        // Headline: Plus Jakarta Sans | Body e Label: Be Vietnam Pro
        titulo: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
