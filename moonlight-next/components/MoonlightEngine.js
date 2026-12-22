'use client';
import { useEffect } from 'react';
import { initMoonlight } from '../lib/moonlight/engine';

/* Starts the Moonlight engine once, in the browser only (useEffect never runs during server rendering). */
export default function MoonlightEngine() {
  useEffect(() => {
    initMoonlight();
  }, []);
  return null;
}
