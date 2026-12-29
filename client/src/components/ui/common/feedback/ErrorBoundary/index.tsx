import React from "react";
import { ErrorPage } from "@/components/routes/Error";
import type {
  ErrorBoundaryProps,
  State,
} from "@/components/ui/common/feedback/types";

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) return this.props.fallback;
      return <ErrorPage status={500} onRetry={this.handleRetry} />;
    }
    return this.props.children;
  }
}
