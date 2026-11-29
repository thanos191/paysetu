# Saarthi Demo

A voice-guided React frontend for a controlled electricity bill payment journey.

## Features

- Full-screen Saarthi guidance layer with a robot-like assistant
- English, Hindi, and Marathi guidance
- Browser speech recognition and text-to-speech
- Pulsing visual highlights around the current target
- Deterministic flow from home to payment confirmation
- Safety warning before the simulated payment
- Responsive desktop and mobile layout

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite. Microphone recognition works best in Chrome or Edge on localhost or HTTPS.

## Build

```bash
npm run build
```

Saarthi only provides guidance and never performs an action or payment automatically.

## Starter notes

The original Vite setup used two official plugins:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
