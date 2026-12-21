import { motion } from 'framer-motion';
import { LUXURY_EASE } from '../../utils/formatters';

export default function ScrollReveal({
  children,
  delay = 0,
  y = 32,
  scale = 0.96,
  duration = 0.7,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
