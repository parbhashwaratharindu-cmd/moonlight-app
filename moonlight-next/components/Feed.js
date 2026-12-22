/* Feed header, sub-filter chips and the card / profile / sample-media area. */
export default function Feed() {
  return (
    <main>
      <div id="hd">
        <h1 className="h1" id="h1"></h1>
        <p className="sub" id="sub"></p>
        <div id="subchips" className="subchips"></div>
      </div>
      <div id="out"></div>
    </main>
  );
}
