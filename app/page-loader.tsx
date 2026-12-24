'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BrandLogo } from './brand-logo';

const DISPLAY_MS = 2000;
const EXIT_MS = 350;

function RouteLoader() {
  const [visible, setVisible] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    // Include the exit fade in the two-second presentation.
    const timer = window.setTimeout(() => setVisible(false), DISPLAY_MS - EXIT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return <AnimatePresence>{visible && <motion.div className="brand-page-loader" role="status" aria-label="Opening GD Homes" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: EXIT_MS / 1000, ease: 'easeInOut' }}>
    <div className="brand-loader-grid" aria-hidden="true"/>
    <div className="brand-loader-corner brand-loader-corner-top" aria-hidden="true"/>
    <div className="brand-loader-corner brand-loader-corner-bottom" aria-hidden="true"/>
    <div className="brand-loader-content">
      <motion.p className="brand-loader-eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .45 }}>JAIPUR · REAL ESTATE</motion.p>
      <div className="brand-loader-stage">
        <motion.div className="brand-loader-halo" aria-hidden="true" initial={{ opacity: 0, scale: reducedMotion ? 1 : .85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.5 }}/>
        <motion.div className="brand-loader-logo" initial={{ opacity: 0, y: reducedMotion ? 0 : 18, scale: reducedMotion ? 1 : .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .85, ease: [.22, 1, .36, 1] }}><BrandLogo sizes="(max-width:760px) 264px, 340px"/></motion.div>
      </div>
      <motion.div className="brand-loader-caption" initial={{ opacity: 0, y: reducedMotion ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5, duration: .55 }}>
        <p>A place for your next chapter.</p>
        <div className="brand-loader-progress" aria-hidden="true"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: (DISPLAY_MS - EXIT_MS) / 1000, ease: 'linear' }}/></div>
        <span>BUY · SELL · RENT · LAND</span>
      </motion.div>
    </div>
    <span className="brand-loader-footnote" aria-hidden="true">GD HOMES · JAIPUR</span>
  </motion.div>}</AnimatePresence>;
}

export function PageLoader() {
  const pathname = usePathname();
  // A new route, refresh, or history navigation gets a fresh presentation.
  // In-page anchors and filter changes do not interrupt the visitor.
  return <RouteLoader key={pathname}/>;
}
