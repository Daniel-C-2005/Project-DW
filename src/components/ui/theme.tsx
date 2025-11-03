// Componentes de UI reutilizables con tema NotebookLM

export const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-dark-surface border border-dark-border rounded-lg ${className}`}>
    {children}
  </div>
)

export const CardHeader = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`px-6 py-4 border-b border-dark-border ${className}`}>
    {children}
  </div>
)

export const CardBody = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`p-6 ${className}`}>
    {children}
  </div>
)

export const Button = ({ 
  children, 
  variant = 'primary', 
  className = '',
  ...props 
}: { 
  children: React.ReactNode; 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  className?: string;
  [key: string]: any;
}) => {
  const variants = {
    primary: 'bg-primary-600 hover:bg-primary-700 text-white',
    secondary: 'bg-dark-hover hover:bg-dark-border text-dark-text',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    ghost: 'bg-transparent hover:bg-dark-hover text-dark-text'
  }
  
  return (
    <button 
      className={`px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export const Input = ({ className = '', ...props }: { className?: string; [key: string]: any }) => (
  <input
    className={`w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${className}`}
    {...props}
  />
)

export const Badge = ({ 
  children, 
  variant = 'default' 
}: { 
  children: React.ReactNode; 
  variant?: 'default' | 'success' | 'warning' | 'primary';
}) => {
  const variants = {
    default: 'bg-dark-hover text-dark-text',
    success: 'bg-green-900/30 text-green-400 border border-green-800',
    warning: 'bg-yellow-900/30 text-yellow-400 border border-yellow-800',
    primary: 'bg-primary-900/30 text-primary-400 border border-primary-800'
  }
  
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${variants[variant]}`}>
      {children}
    </span>
  )
}
