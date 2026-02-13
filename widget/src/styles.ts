// CSS styles for the widget
export const styles = `
:host {
  --pdw-accent: #ff6b35;
  --pdw-bg: #ffffff;
  --pdw-text: #333333;
  --pdw-border: #e0e0e0;
  --pdw-success: #28a745;
  --pdw-error: #dc3545;
  --pdw-font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  
  display: block;
  font-family: var(--pdw-font-family);
  font-size: 14px;
  line-height: 1.5;
  color: var(--pdw-text);
}

.pdw-container {
  font-family: var(--pdw-font-family);
  background: var(--pdw-bg);
  border: 1px solid var(--pdw-border);
  border-radius: 8px;
  padding: 16px;
  box-sizing: border-box;
}

.pdw-title {
  all: initial;
  font-family: var(--pdw-font-family);
  font-size: 14px;
  font-weight: 600;
  color: var(--pdw-text);
  margin: 0 0 12px 0;
  display: block;
}

.pdw-form {
  all: initial;
  display: flex;
  gap: 8px;
  flex-direction: column;
}

@media (min-width: 400px) {
  .pdw-form {
    flex-direction: row;
    flex-wrap: wrap;
  }
}

.pdw-input {
  all: initial;
  font-family: var(--pdw-font-family);
  flex: 1;
  padding: 10px 12px;
  border: 1px solid var(--pdw-border);
  border-radius: 6px;
  font-size: 14px;
  color: var(--pdw-text);
  box-sizing: border-box;
  background: var(--pdw-bg);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.pdw-input:focus {
  outline: none;
  border-color: var(--pdw-accent);
  box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
}

.pdw-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.pdw-button {
  all: initial;
  font-family: var(--pdw-font-family);
  padding: 10px 20px;
  background: var(--pdw-accent);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, transform 0.1s;
  box-sizing: border-box;
  white-space: nowrap;
}

.pdw-button:hover:not(:disabled) {
  background: #e55a2a;
}

.pdw-button:active:not(:disabled) {
  transform: scale(0.98);
}

.pdw-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.pdw-message {
  all: initial;
  font-family: var(--pdw-font-family);
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  font-size: 13px;
  display: block;
  animation: pdw-slide-in 0.3s ease-out;
}

.pdw-message.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.pdw-message.error {
  background: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.pdw-message.info {
  background: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}

@keyframes pdw-slide-in {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.pdw-spinner {
  all: initial;
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: pdw-spin 0.6s linear infinite;
  vertical-align: middle;
  margin-right: 6px;
}

@keyframes pdw-spin {
  to { transform: rotate(360deg); }
}
`;
