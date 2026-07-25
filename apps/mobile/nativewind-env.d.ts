/// <reference types="nativewind/types" />

// NativeWind régénère normalement ce fichier au démarrage de Metro
// (setupTypeScript), mais `tsc --noEmit` seul ne déclenche jamais le
// bundler — ce shim garde le typecheck fonctionnel sans lancer Metro.
declare module '*.css'
