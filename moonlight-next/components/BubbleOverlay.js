import AlienHedgehog from './AlienHedgehog';

/* Markup for the transparent bubble overlay. All behavior (rising bubbles, pop, slash, gathering media, CTA, quills) lives in lib/moonlight/bubbleOverlay.js. */
export default function BubbleOverlay() {
  return (
    <div id="fx" role="dialog" aria-modal="true" aria-label="Film genres">
      <div className="fx-back"></div>
      <div className="fx-bd" id="fxbd">
        <div className="fx-orb" id="fxorb"></div>
      </div>
      <div className="fx-lay" id="fxlay"></div>
      <div className="fx-fx" id="fxfx"></div>
      <canvas id="fxcv" aria-hidden="true"></canvas>
      <div className="fx-top">
        <div className="fx-title">
          <b>🎬 Films</b>
          <span id="fxhint"></span>
        </div>
        <button className="fx-close" id="fxclose" aria-label="Close Films genres">✕ Close</button>
      </div>
      <div className="fx-picked" id="fxpicked" aria-live="polite"></div>
      <div className="fx-cta" id="fxcta">
        <button className="fx-go" id="fxgo"></button>
        <button className="fx-again" id="fxagain" aria-label="Reset and bring the bubbles back">↺ Reset</button>
      </div>
      <AlienHedgehog />
    </div>
  );
}
