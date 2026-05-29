# Weather Dashboard

A compact, responsive Next.js weather dashboard that shows live weather details for any city using the Open-Meteo APIs.

## What this app does

- Search by city name
- Fetch current weather and hourly forecast
- Show temperature, wind speed, timezone, elevation, and weather condition details
- Display weather-driven UI with day/night and hot/cool background themes
- Render inline SVG weather icons for current and hourly conditions
- No API key required for weather data

## Project structure

- `app/page.tsx` - main weather dashboard user interface
- `package.json` - project dependencies and available scripts
- `README.md` - project documentation

## Run locally

Install dependencies once:

```bash
npm install
```

Then start the app:

```bash
npm run dev
```

Open the browser at:

```text
http://localhost:3000
```

## How to use

1. Type a city name in the search box (for example, `Tokyo`, `Paris`, or `New York`).
2. Click **Search**.
3. The page will update with the current weather and a compact hourly forecast.
4. If the city cannot be found, an error message will appear.

## Features

- **Responsive layout**: compact design for desktop and mobile devices
- **Live weather search**: no preload of a default city
- **Hourly forecast**: six future hours with temperature and icons
- **Dynamic background**: visual theme updates for day/night and weather conditions
- **SVG icons**: clean weather icons that scale on all screens

## Notes

- This dashboard uses the free Open-Meteo geocoding API and weather API.
- No external API key is needed.
- The app is built using Next.js 16.x and React 19.x.

## Available scripts

- `npm run dev` — run the development server
- `npm run build` — build the production site
- `npm start` — run the production server after build
- `npm run lint` — run ESLint checks

## Next steps

If you want to extend the app, you can add:

- daily forecast cards
- weather icons with animation
- search history and recent cities
- persistence with local storage
- API-based location suggestions
