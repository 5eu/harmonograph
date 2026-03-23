import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../store/useStore';

export default function GalleryModal() {
  const show = useStore(s => s.showGallery);
  const setShow = useStore(s => s.setShowGallery);
  const [drawings, setDrawings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show) {
      setLoading(true);
      fetch('/api/gallery')
        .then(r => r.json())
        .then(d => { setDrawings(d); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [show]);

  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 flex items-center justify-center bg-ink/70 backdrop-blur-sm"
        onClick={() => setShow(false)}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full mx-4 p-6 bg-parchment border border-warm-gray/30 shadow-2xl max-h-[80vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-display text-2xl font-bold text-ink">Gallery</h2>
            <button
              onClick={() => setShow(false)}
              className="text-warm-gray hover:text-ink text-xl px-2 py-1"
            >
              ✕
            </button>
          </div>

          {loading && (
            <p className="text-center text-warm-gray font-mono text-sm py-8">Loading...</p>
          )}

          {!loading && drawings.length === 0 && (
            <div className="text-center py-12">
              <p className="text-2xl mb-2">🎨</p>
              <p className="text-warm-gray font-mono text-sm">No drawings saved yet.</p>
              <p className="text-warm-gray font-mono text-xs mt-1">Draw something and save it to see it here.</p>
            </div>
          )}

          {!loading && drawings.length > 0 && (
            <div className="grid grid-cols-3 gap-3">
              {drawings.map((d) => (
                <div key={d.shortId} className="border border-warm-gray/20 rounded-sm overflow-hidden
                                                  hover:border-brass/40 transition-colors group">
                  {d.previewData ? (
                    <img src={d.previewData} alt={d.name} className="w-full aspect-square object-cover" />
                  ) : (
                    <div className="w-full aspect-square bg-ink flex items-center justify-center text-warm-gray text-sm">
                      🖼
                    </div>
                  )}
                  <div className="p-2">
                    <p className="text-xs font-display font-bold text-ink truncate">{d.name}</p>
                    <p className="text-[10px] font-mono text-warm-gray mt-0.5">
                      {d.views} views · {new Date(d.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
