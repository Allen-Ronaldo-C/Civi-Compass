import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  retryCount: number;
}

export class ErrorBoundary extends Component<Props, State> {
  private maxRetries = 3;
  private retryTimeouts: number[] = [];

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    // Log error to service in production
    if (import.meta.env.PROD) {
      // In production, you would send this to an error reporting service
      console.warn('Error would be sent to error reporting service:', {
        error: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
      });
    }
  }

  handleRetry = () => {
    if (this.state.retryCount < this.maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: undefined,
        errorInfo: undefined,
        retryCount: prevState.retryCount + 1,
      }));

      // Clear any existing retry timeouts
      this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
      this.retryTimeouts = [];

      // Set a timeout to check if the error persists
      const timeout = setTimeout(() => {
        if (this.state.hasError) {
          console.error('Retry failed, error persists');
        }
      }, 5000);
      this.retryTimeouts.push(timeout);
    }
  };

  handleReset = () => {
    // Clear all retry timeouts
    this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
    this.retryTimeouts = [];

    // Reload the page if retry count is exceeded
    if (this.state.retryCount >= this.maxRetries) {
      console.log('Max retries reached, reloading page...');
      window.location.reload();
      return;
    }

    // Otherwise reset error boundary state to allow continuing
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      retryCount: 0,
    });
  };

  componentWillUnmount() {
    // Clean up timeouts
    this.retryTimeouts.forEach(timeout => clearTimeout(timeout));
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const canRetry = this.state.retryCount < this.maxRetries;
      const isNetworkError = this.state.error?.message.includes('fetch') || 
                           this.state.error?.message.includes('network') ||
                           this.state.error?.message.includes('connection');

      return (
        <div className="error-boundary">
          <div className="error-boundary-content">
            <div className="error-boundary-icon">
              <AlertTriangle size={48} />
            </div>
            
            <h2 className="error-boundary-title">
              {isNetworkError ? "Connection Issue" : "Something went wrong"}
            </h2>
            
            <p className="error-boundary-message">
              {isNetworkError 
                ? "We're having trouble connecting. Please check your internet connection and try again."
                : "We encountered an unexpected error. This has been logged and we'll work to fix it."}
            </p>

            {/* Show actual error message in development */}
            {import.meta.env.DEV && this.state.error && (
              <div className="error-boundary-dev-error">
                <strong>Error:</strong> {this.state.error.message}
              </div>
            )}

            {this.state.retryCount > 0 && (
              <p className="error-boundary-retry-info">
                Retry attempt {this.state.retryCount} of {this.maxRetries}
                {!canRetry && " - Reloading page..."}
              </p>
            )}

            <div className="error-boundary-actions">
              {canRetry && (
                <button 
                  onClick={this.handleRetry}
                  className="btn btn-primary"
                >
                  <RefreshCw size={16} />
                  Try Again
                </button>
              )}
              
              <button 
                onClick={() => this.handleReset()}
                className="btn btn-secondary"
              >
                {canRetry ? "Skip" : "Reload Page"}
              </button>
            </div>

            {import.meta.env.DEV && this.state.error && (
              <details className="error-boundary-details">
                <summary>Error Details (Development Only)</summary>
                <pre className="error-boundary-stack">
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
