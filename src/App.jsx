import Header from './components/Header';
import HarmonographCanvas from './components/HarmonographCanvas';
import ControlPanel from './components/ControlPanel';
import Onboarding from './components/Onboarding';
import PresetsModal from './components/PresetsModal';
import GalleryModal from './components/GalleryModal';

export default function App() {
  return (
    <div className="h-screen flex flex-col bg-parchment">
      <Header />
      <div className="flex flex-1 min-h-0">
        <HarmonographCanvas />
        <ControlPanel />
      </div>
      <Onboarding />
      <PresetsModal />
      <GalleryModal />
    </div>
  );
}
