'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ScorpionIcon } from '../brand/ScorpionIcon';

export function Wordmark({ artist }: { artist: string }) {
  const reduced = useReducedMotion();
  if (artist.trim().toLowerCase() !== 'scorpion') return <span className="alternateMark">{artist}</span>;
  const parts = ['S', 'C', 'icon', 'R', 'P', 'I', 'O', 'N'];
  return <span>{parts.map((part, index) => <motion.span key={index} initial={false} animate={reduced ? {} : { y: [0, -12, 0], filter: ['blur(0px)', 'blur(3px)', 'blur(0px)'] }} transition={{ duration: .75, delay: index * .06 }} className="markLetter">{part === 'icon' ? <ScorpionIcon className="markIcon" /> : part}</motion.span>)}</span>;
}
