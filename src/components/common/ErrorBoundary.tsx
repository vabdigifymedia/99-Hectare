import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AppErrorState } from './AppErrorState';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  declare props: Readonly<Props>;
  declare setState: (state: Partial<State>) => void;

  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary] Unhandled render exception:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <AppErrorState
          variant="500"
          title={this.props.fallbackTitle || 'We could not display this section'}
          description="An unexpected interface error occurred. Technical diagnostics have been logged for our team. Please reload or return to the homepage."
          onRetry={() => {
            this.setState({ hasError: false, error: null });
            window.location.reload();
          }}
          onNavigateHome={() => {
            this.setState({ hasError: false, error: null });
            window.location.href = '/';
          }}
        />
      );
    }

    return this.props.children;
  }
}
