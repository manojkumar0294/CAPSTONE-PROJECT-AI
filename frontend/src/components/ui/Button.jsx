import { forwardRef } from 'react'
import { motion } from 'framer-motion'

const variants = {
  primary: 'btn-primary btn-md',
  secondary: 'btn-secondary btn-md',
  ghost: 'btn-ghost btn-md',
  danger: 'btn-danger btn-md',
}

const sizes = {
  sm: 'btn-sm',
  md: 'btn-md',
  lg: 'btn-lg',
}

const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  className = '',
  disabled,
  onClick,
  type = 'button',
  ...props
}, ref) => {
  const baseClass = `btn ${variants[variant]} ${size !== 'md' ? sizes[size] : ''} ${className}`

  return (
    <motion.button
      ref={ref}
      type={type}
      className={baseClass}
      disabled={disabled || loading}
      onClick={onClick}
      whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : icon ? (
        <span className="flex-shrink-0">{icon}</span>
      ) : null}
      {children}
      {iconRight && !loading && <span className="flex-shrink-0">{iconRight}</span>}
    </motion.button>
  )
})

Button.displayName = 'Button'
export default Button
