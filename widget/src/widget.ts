import { styles } from "./styles";
import { ApiClient, ProductData, getErrorMessage } from "./api";

type WidgetState = "idle" | "submitting" | "success" | "error";

export class PriceDropWidget extends HTMLElement {
  private shadow: ShadowRoot;
  private emailInput: HTMLInputElement | null = null;
  private submitButton: HTMLButtonElement | null = null;
  private messageContainer: HTMLDivElement | null = null;
  private state: WidgetState = "idle";
  private apiClient: ApiClient;

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: "open" });

    const apiUrl = this.getAttribute("api-url") || "http://localhost:3000";
    this.apiClient = new ApiClient(apiUrl);
  }

  connectedCallback() {
    this.render();
    
    // Check if already subscribed
    if (this.getAttribute('already-subscribed') === 'true') {
      this.showAlreadySubscribed();
    } else {
      this.attachEventListeners();
    }
  }

  private getProductData(): ProductData {
    return {
      name: this.getAttribute("product-name") || "",
      price: this.getAttribute("product-price") || "",
      url: this.getAttribute("product-url") || window.location.href,
    };
  }

  private render() {
    const container = document.createElement("div");
    container.innerHTML = `
      <style>${styles}</style>
      <div class="pdw-container">
        <div class="pdw-title">Price Drop Notifier</div>
        <form class="pdw-form">
          <input
            type="email"
            class="pdw-input"
            placeholder="Enter your email"
            required
            aria-label="Email address"
          />
          <button type="submit" class="pdw-button">
            Notify Me
          </button>
        </form>
        <div class="pdw-message-container"></div>
      </div>
    `;

    this.shadow.appendChild(container);

    this.emailInput = this.shadow.querySelector(".pdw-input");
    this.submitButton = this.shadow.querySelector(".pdw-button");
    this.messageContainer = this.shadow.querySelector(".pdw-message-container");
  }

  private attachEventListeners() {
    const form = this.shadow.querySelector(".pdw-form");
    form?.addEventListener("submit", (e) =>
      this.handleSubmit(e as SubmitEvent),
    );
  }

  private async handleSubmit(e: SubmitEvent) {
    e.preventDefault();

    if (!this.emailInput || !this.submitButton) return;

    const email = this.emailInput.value.trim();
    if (!email) return;

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      this.showMessage("error", "Please enter a valid email address.");
      return;
    }

    this.setState("submitting");

    const product = this.getProductData();
    const response = await this.apiClient.subscribe({ email, product });

    if (response.ok) {
      this.setState("success");
      this.showMessage(
        "success",
        "✓ Success! We'll notify you when the price drops.",
      );
      this.emailInput.remove();
      this.submitButton.remove();

      // Notify for userscript localStorage tracking
      // Works for both script injection (same window) and iframe (parent window)
      const message = {
        type: "pdw-subscription-success",
        productUrl: product.url,
      };
       
      try {
        // Post to current window (for script injection)
        window.postMessage(message, "*");
        
        // Post to parent if we're in an iframe
        if (window.parent !== window) {
          window.parent.postMessage(message, "*");
        }
      } catch (err) {
        console.warn("[Price Drop Widget] Could not post message:", err);
      }
    } else {
      this.setState("error");
      const errorMsg = response.error
        ? getErrorMessage(response.error)
        : "An error occurred.";
      this.showMessage("error", errorMsg);
    }

    // Reset to idle state after 5 seconds
    setTimeout(() => this.setState("idle"), 5000);
  }

  private setState(newState: WidgetState) {
    this.state = newState;
    this.updateUI();
  }

  private updateUI() {
    if (!this.emailInput || !this.submitButton) return;

    const isSubmitting = this.state === "submitting";
    this.emailInput.disabled = isSubmitting;
    this.submitButton.disabled = isSubmitting;

    if (isSubmitting) {
      this.submitButton.innerHTML =
        '<span class="pdw-spinner"></span>Sending...';
    } else {
      this.submitButton.textContent = "Notify Me";
    }
  }

  private showMessage(type: "success" | "error" | "info", message: string) {
    if (!this.messageContainer) return;

    this.messageContainer.innerHTML = `
      <div class="pdw-message ${type}">${message}</div>
    `;
  }
  
  private showAlreadySubscribed() {
    // Hide the form
    const form = this.shadow.querySelector('.pdw-form');
    if (form) {
      (form as HTMLElement).style.display = 'none';
    }
    
    // Show already subscribed message
    this.showMessage('info', '✓ You\'re already subscribed to price drops for this product.');
  }
}

// Register the custom element
if (!customElements.get("price-drop-widget")) {
  customElements.define("price-drop-widget", PriceDropWidget);
}
