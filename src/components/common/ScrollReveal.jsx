import { motion } from 'framer-motion';
import { LUXURY_EASE } from '../../utils/formatters';

export default function ScrollReveal({
  children,
  delay = 0,
  y = 24,
  duration = 0.65,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
