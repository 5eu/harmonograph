import useStore from '../store/useStore';

export default function Header() {
  const setShowGallery = useStore(s => s.setShowGallery);
  const pendulums = useStore(s => s.pendulums);
  const isDrawing = useStore(s => s.isDrawing);

  // Save current drawing to gallery
  const saveDrawing = async () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    try {
      // Create a smaller preview
      const preview = document.createElement('canvas');
      preview.width = 200;
      preview.height = 200;
      const pCtx = preview.getContext('2d');
      pCtx.drawImage(canvas, 0, 0, 200, 200);
      const previewData = preview.toDataURL('image/jpeg', 0.6);

      const store = useStore.getState();
      const res = await fetch('/api/drawings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Drawing ${new Date().toLocaleTimeString()}`,
          params: {
            pendulums: store.pendulums,
            penSize: store.penSize,
            colorMode: store.colorMode,
            palette: store.palette,
            speed: store.speed,
          },
          previewData,
        }),
      });
      if (res.ok) {
        // Brief flash feedback
        const btn = document.getElementById('save-btn');
        if (btn) {
          btn.textContent = '✓ Saved';
          setTimeout(() => { btn.textContent = '⊕ Save'; }, 1500);
        }
      }
    } catch (err) {
      console.error('Save failed:', err);
    }
  };

  return (
    <header className="flex items-center justify-between px-5 py-3 bg-parchment-dark/60 border-b border-warm-gray/20">
      <div className="flex items-center gap-4">
        <h1 className="font-display text-xl font-bold tracking-tight text-ink">
          <span className="text-brass">✦</span> Harmonograph
        </h1>
        {/* Live frequency ratio display */}
        <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-warm-gray">
          <span>X: {pendulums[0].frequency}:{pendulums[2].frequency || '—'}</span>
          <span className="text-brass/30">|</span>
          <span>Y: {pendulums[1].frequency}:{pendulums[3].frequency || '—'}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          id="save-btn"
          onClick={saveDrawing}
          disabled={isDrawing}
          className="px-3 py-1.5 bg-brass text-parchment font-mono text-xs rounded-sm
                     hover:bg-brass-light transition-colors border border-brass-light/30
                     disabled:opacity-40 disabled:cursor-not-allowed
                     shadow-[2px_2px_0_rgba(0,0,0,0.2)]"
        >
          ⊕ Save
        </button>
        <button
          onClick={() => setShowGallery(true)}
          className="px-3 py-1.5 bg-transparent text-ink font-mono text-xs rounded-sm
                     hover:bg-parchment-dark transition-colors border border-warm-gray/30"
        >
          ⊞ Gallery
        </button>
      </div>
    </header>
  );
}
