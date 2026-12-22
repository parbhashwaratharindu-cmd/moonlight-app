import { hogSVG } from '../lib/moonlight/hedgehogSvg';

/* The 3D alien hedgehog. The SVG is pure and deterministic, so server and client markup match exactly. */
export default function AlienHedgehog() {
  return (
    <button
      className="fx-hog"
      id="fxhog"
      aria-label="Tickle the hedgehog to pop all genres"
      dangerouslySetInnerHTML={{ __html: hogSVG() }}
    />
  );
}
