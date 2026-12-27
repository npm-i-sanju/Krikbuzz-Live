import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('The application encountered an unexpected error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main className="fatal-error">
          <span className="eyebrow">Unexpected error</span>
          <h1>We hit a snag.</h1>
          <p>The page could not be displayed. Try loading it again.</p>
          <button
            className="button button--primary"
            type="button"
            onClick={() => this.setState({ error: null })}
          >
            Try again
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}