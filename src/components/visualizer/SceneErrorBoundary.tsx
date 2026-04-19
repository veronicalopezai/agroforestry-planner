import { Component, ReactNode } from 'react';

interface Props { children: ReactNode }
interface State { error: Error | null }

export default class SceneErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center h-[700px] rounded-xl border bg-muted text-center p-8">
          <p className="text-lg font-semibold text-destructive mb-2">3D scene failed to load</p>
          <p className="text-sm text-muted-foreground max-w-md">{this.state.error.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
