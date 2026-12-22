/* Search bar, Past / Now / Soon filters and the 7 category pills (the engine renders the buttons into #times and #cats). */
export default function TopFilters() {
  return (
    <header>
      <div className="in">
        <div className="top">
          <button className="mlogo" data-nav="logo" aria-label="Home"></button>
          <input id="q" className="search" placeholder="Search titles, #tags or @handle" aria-label="Search" />
        </div>
        <div className="times" id="times"></div>
        <div className="cats" id="cats"></div>
      </div>
    </header>
  );
}
