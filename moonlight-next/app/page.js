import Splash from '../components/Splash';
import Sidebar from '../components/Sidebar';
import TopFilters from '../components/TopFilters';
import Feed from '../components/Feed';
import BubbleOverlay from '../components/BubbleOverlay';
import { Drawer, Modal, Toast } from '../components/Panels';
import MoonlightEngine from '../components/MoonlightEngine';

/* Server-rendered shells (static markup, no state). The client engine fills them in after hydration. */
export default function Page() {
  return (
    <>
      <Splash />
      <Sidebar />
      <div id="wrap">
        <TopFilters />
        <Feed />
      </div>
      <BubbleOverlay />
      <Drawer />
      <Modal />
      <Toast />
      <MoonlightEngine />
    </>
  );
}
