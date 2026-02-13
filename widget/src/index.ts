import './widget';

// Export for programmatic usage
export { PriceDropWidget } from './widget';
export { ApiClient } from './api';

// Auto-init if data attribute exists
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const autoInit = document.querySelectorAll('[data-pdw-auto-init]');
    autoInit.forEach((el) => {
      if (el.tagName.toLowerCase() !== 'price-drop-widget') {
        const widget = document.createElement('price-drop-widget');
        
        // Copy attributes from data element
        const name = el.getAttribute('data-product-name');
        const price = el.getAttribute('data-product-price');
        const url = el.getAttribute('data-product-url');
        const apiUrl = el.getAttribute('data-api-url');
        
        if (name) widget.setAttribute('product-name', name);
        if (price) widget.setAttribute('product-price', price);
        if (url) widget.setAttribute('product-url', url);
        if (apiUrl) widget.setAttribute('api-url', apiUrl);
        
        el.appendChild(widget);
      }
    });
  });
}
