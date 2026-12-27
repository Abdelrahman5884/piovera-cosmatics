import { motion } from 'framer-motion';
import { LUXURY_EASE } from '../../utils/formatters';

export default function ScrollReveal({
  children,
  delay = 0,
  y = 22,
  scale = 0.98,
  duration = 0.6,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
