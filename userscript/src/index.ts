interface ProductInfo {
  name: string;
  price: string;
  url: string;
}

interface ExtractorConfig {
  name: string;
  domain: string;
  productPattern: RegExp;
  selectors: {
    title: string[];
    price: string[];
    insertBefore?: string;
    insertAfter?: string;
  };
}

const extractors: ExtractorConfig[] = [
  {
    name: "Amazon",
    domain: "amazon",
    productPattern: /\/(dp|gp\/product)\/[A-Z0-9]{10}/,
    selectors: {
      title: ["#productTitle", "#title", "h1.product-title"],
      price: [
        ".a-price .a-offscreen",
        "#priceblock_ourprice",
        "#priceblock_dealprice",
        ".a-price-whole",
      ],
      insertBefore: "#buybox",
      insertAfter: "#productTitle",
    },
  },
  {
    name: "eBay",
    domain: "ebay",
    productPattern: /\/itm\/\d+/,
    selectors: {
      title: [".x-item-title__mainTitle", "#itemTitle", "h1.it-ttl"],
      price: [".x-price-primary .ux-textspans", "#prcIsum", ".display-price"],
      insertBefore: ".vi-evo-row-gap",
    },
  },
  {
    name: "demo",
    domain: "localhost",

    productPattern: /.*/,
    selectors: {
      title: [".product-title"],
      price: [".product-price"],
      insertAfter: ".product-title",
    },
  },
];

class PriceDropInjector {
  private widgetUrl = "http://localhost:3000/assets/price-drop-widget.min.js";
  private embedUrl = "http://localhost:3000/embed/price-drop.html";
  private storageKey = "pdw_subscribed_";

  constructor() {
    this.init();
  }

  private init() {
    const extractor = this.detectSite();
    if (!extractor) {
      console.log("[Price Drop Widget] Not a supported product page");
      return;
    }

    console.log(`[Price Drop Widget] Detected ${extractor.name} product page`);

    const product = this.extractProductInfo(extractor);
    if (!product) {
      console.log("[Price Drop Widget] Could not extract product info");
      return;
    }

    // Check if already subscribed
    const alreadySubscribed = this.isSubscribed(product.url);
    if (alreadySubscribed) {
      console.log("[Price Drop Widget] Already subscribed to this product");
    }

    this.injectWidget(extractor, product, alreadySubscribed);
  }

  private detectSite(): ExtractorConfig | null {
    const url = window.location.href;
    const hostname = window.location.hostname;

    for (const extractor of extractors) {
      if (
        hostname.includes(extractor.domain) &&
        extractor.productPattern.test(url)
      ) {
        return extractor;
      }
    }

    return null;
  }

  private extractProductInfo(extractor: ExtractorConfig): ProductInfo | null {
    const title = this.extractText(extractor.selectors.title);
    const price = this.extractText(extractor.selectors.price);

    if (!title || !price) {
      return null;
    }

    return {
      name: title.trim(),
      price: price.trim(),
      url: window.location.href.split("?")[0], // Remove query params
    };
  }

  private extractText(selectors: string[]): string | null {
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        return element.textContent || null;
      }
    }
    return null;
  }

  private injectWidget(
    extractor: ExtractorConfig,
    product: ProductInfo,
    alreadySubscribed: boolean = false,
  ) {
    // Create container
    const container = document.createElement("div");
    container.id = "price-drop-widget-container";
    container.style.cssText = `
      margin: 20px 0;
      padding: 0;
      min-height: 80px;
      box-sizing: border-box;
    `;

    // Find insertion point
    let insertionPoint: Element | null = null;

    if (extractor.selectors.insertBefore) {
      insertionPoint = document.querySelector(extractor.selectors.insertBefore);
      if (insertionPoint) {
        insertionPoint.parentNode?.insertBefore(container, insertionPoint);
      }
    }

    if (!insertionPoint && extractor.selectors.insertAfter) {
      insertionPoint = document.querySelector(extractor.selectors.insertAfter);
      if (insertionPoint) {
        insertionPoint.parentNode?.insertBefore(
          container,
          insertionPoint.nextSibling,
        );
      }
    }

    if (!insertionPoint) {
      console.log("[Price Drop Widget] Could not find insertion point");
      return;
    }

    // Try script injection first
    this.tryScriptInjection(container, product, alreadySubscribed).catch(() => {
      console.log(
        "[Price Drop Widget] Script injection blocked, trying iframe fallback",
      );
      this.iframeInjection(container, product, alreadySubscribed);
    });

    // Store subscription state on widget success (only if not already subscribed)
    if (!alreadySubscribed) {
      this.setupSuccessListener(product.url);
    }
  }

  private async tryScriptInjection(
    container: HTMLElement,
    product: ProductInfo,
    alreadySubscribed: boolean = false,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      // Create widget element
      const widget = document.createElement("price-drop-widget");
      widget.setAttribute("product-name", product.name);
      widget.setAttribute("product-price", product.price);
      widget.setAttribute("product-url", product.url);
      widget.setAttribute("api-url", "http://localhost:3000");

      if (alreadySubscribed) {
        widget.setAttribute("already-subscribed", "true");
      }

      // Load script
      const script = document.createElement("script");
      script.src = this.widgetUrl;
      script.async = true;

      script.onload = () => {
        container.appendChild(widget);
        console.log("[Price Drop Widget] Script injection successful");
        resolve();
      };

      script.onerror = () => {
        reject(new Error("Script load failed"));
      };

      document.head.appendChild(script);

      // Timeout after 3 seconds
      setTimeout(() => reject(new Error("Script load timeout")), 3000);
    });
  }

  private iframeInjection(
    container: HTMLElement,
    product: ProductInfo,
    alreadySubscribed: boolean = false,
  ) {
    const params = new URLSearchParams({
      name: product.name,
      price: product.price,
      url: product.url,
    });

    if (alreadySubscribed) {
      params.set("subscribed", "true");
    }

    const iframe = document.createElement("iframe");
    iframe.src = `${this.embedUrl}?${params.toString()}`;
    iframe.style.cssText = `
      width: 100%;
      height: 160px;
      border: none;
      display: block;
    `;
    iframe.setAttribute(
      "sandbox",
      "allow-scripts allow-same-origin allow-forms",
    );

    container.appendChild(iframe);
    console.log("[Price Drop Widget] Iframe injection successful");
  }

  private setupSuccessListener(productUrl: string) {
    // Listen for successful subscription
    window.addEventListener("message", (event) => {
      if (event.data?.type === "pdw-subscription-success") {
        this.markSubscribed(productUrl);
      }
    });
  }

  private isSubscribed(productUrl: string): boolean {
    const key = this.storageKey + this.hashUrl(productUrl);
    console.log(
      `[Price Drop Widget] Checking subscription for ${productUrl}: ${localStorage.getItem(key)}`,
    );
    return localStorage.getItem(key) === "true";
  }

  private markSubscribed(productUrl: string) {
    const key = this.storageKey + this.hashUrl(productUrl);
    console.log(`[Price Drop Widget] Marking subscription for ${productUrl}`);
    localStorage.setItem(key, "true");
    console.log("[Price Drop Widget] Subscription marked in storage");
  }

  private hashUrl(url: string): string {
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < url.length; i++) {
      const char = url.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => new PriceDropInjector());
} else {
  new PriceDropInjector();
}
