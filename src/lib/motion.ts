import type { Transition, Variants } from 'framer-motion';

/**
 * Shared Framer Motion choreography system for MSolutions (Phase 9).
 * Pair with <MotionConfig reducedMotion="user"> at the app root.
 */
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_TRANSITION: Transition = {
  duration: 0.45,
  ease: MOTION_EASE,
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.38, ease: MOTION_EASE } },
  exit: { opacity: 0, transition: { duration: 0.2, ease: MOTION_EASE } },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: MOTION_TRANSITION },
};

export const fadeDown: Variants = {
  hidden: { opacity: 0, y: -16 },
  visible: { opacity: 1, y: 0, transition: MOTION_TRANSITION },
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: { opacity: 1, x: 0, transition: MOTION_TRANSITION },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0, transition: MOTION_TRANSITION },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.36, ease: MOTION_EASE } },
};

export const imageReveal: Variants = {
  hidden: { opacity: 0, scale: 1.03 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.55, ease: MOTION_EASE },
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.03,
    },
  },
};

export const subtleHover = {
  y: -3,
  transition: { duration: 0.2, ease: MOTION_EASE },
};

export const buttonTap = {
  scale: 0.98,
  transition: { duration: 0.1 },
};
