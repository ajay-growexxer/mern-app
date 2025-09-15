import React from 'react';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  onClick,
  className = '',
  as: Component = 'button',
  ...props
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-4 focus:ring-primary-200 disabled:bg-primary-400';
      case 'secondary':
        return 'bg-transparent text-primary-600 border border-primary-600 hover:bg-primary-600 hover:text-white focus:ring-4 focus:ring-primary-200 disabled:border-primary-300 disabled:text-primary-300';
      case 'danger':
        return 'bg-red-600 text-white hover:bg-red-700 focus:ring-4 focus:ring-red-200 disabled:bg-red-400';
      case 'ghost':
        return 'bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:ring-4 focus:ring-gray-200 disabled:text-gray-400';
      default:
        return 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-4 focus:ring-primary-200 disabled:bg-primary-400';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-4 py-2 text-sm';
      case 'md':
        return 'px-6 py-3 text-base';
      case 'lg':
        return 'px-8 py-4 text-lg';
      default:
        return 'px-6 py-3 text-base';
    }
  };

  const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium no-underline cursor-pointer transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none';
  const variantClasses = getVariantClasses();
  const sizeClasses = getSizeClasses();

  const classes = [
    baseClasses,
    variantClasses,
    sizeClasses,
    className
  ].filter(Boolean).join(' ');

  return (
    <Component
      type={Component === 'button' ? type : undefined}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            className="opacity-25"
          />
          <path
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            className="opacity-75"
          />
        </svg>
      )}
      <span className={loading ? 'opacity-70' : ''}>
        {children}
      </span>
    </Component>
  );
};

export default Button;
