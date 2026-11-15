export const strings = {
  metadata: {
    title: (product: string) => `${product} | timmbr`,
  },
  breadcrumb: "Breadcrumb",
  home: "Home",
  productId: (sku: string) => `Product ID: ${sku}`,
  by: "by",
  taxNote: "MRP incl. of all taxes",
  discount: (percent: number) => `${percent}% Off`,
  clearance: "Clearance sale",
  stock: {
    low: (n: number) => `Please hurry! Only ${n} left in stock`,
    out: "Out of stock",
    outHint:
      "This option is sold out. Pick another option, or check back soon.",
  },
  picker: {
    outOfStock: "Out of stock",
    unavailable: "Unavailable",
  },
  quantity: {
    group: "Quantity",
    decrease: "Decrease quantity",
    increase: "Increase quantity",
  },
  addToCart: "Add to cart",
  adding: "Adding…",
  soldOut: "Sold out",
  goToCart: "Go to cart",
  inCart: (n: number) => `${n} in your cart`,
  addMore: "Add more",
  added: {
    title: "Added to cart",
    description: (title: string, quantity: number) =>
      quantity > 1 ? `${quantity} × ${title}` : title,
    viewCart: "View cart",
  },
  errors: {
    outOfStock: (available: number) =>
      available > 0
        ? `Only ${available} left. Lower the quantity to add it.`
        : "This option just sold out. Pick another option.",
    limit: (max: number) => `You can add up to ${max} of this item.`,
    unavailable: "This item can't be added right now.",
    generic: "Couldn't add to cart. Please try again.",
  },
  wishlist: {
    add: "Save to wishlist",
    remove: "Remove from wishlist",
    added: "Saved to your wishlist",
    removed: "Removed from your wishlist",
    failed: "Couldn't update your wishlist. Please try again.",
  },
  delivery: {
    fast: { lead: "Fast delivery: ships within", value: "24–48 hours" },
    standard: { lead: "Ships within", value: "5–7 days" },
  },
  /** Used when the CMS "pdp-trust" section is missing or unreachable. */
  trust: {
    items: [
      { icon: "shipping", label: "Free shipping*" },
      { icon: "warranty", label: "60 months warranty*" },
      { icon: "installation", label: "Free installation*" },
      { icon: "emi", label: "No-cost EMI" },
    ],
    note: "*On orders above ₹10,000. Warranty covers manufacturing defects.",
  },
  sections: {
    description: "Description",
    specifications: "Specifications",
    care: "Care & warranty",
    careBody: [
      "Dust with a soft, dry cloth; wipe spills straight away.",
      "Keep out of direct sunlight and away from heat sources to protect the finish.",
      "Solid wood breathes: small changes with the seasons are natural, not defects.",
    ],
  },
  similar: "You may also like",
  recentlyViewed: "Recently viewed",
  gallery: {
    gallery: "Product images",
    previous: "Previous image",
    next: "Next image",
    close: "Close",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
  },
  mobileBar: "Buy",
  card: {
    options: "1+ Options",
    outOfStock: "Out of stock",
  },
  reviews: {
    heading: "Customer reviews",
    jumpToReviews: (average: string, count: number) =>
      `Rated ${average} out of 5. See ${count === 1 ? "1 customer review" : `${count} customer reviews`}`,
    distributionLabel: "Filter by rating",
    filterByStar: (star: number, count: number, percent: number) =>
      `${star} star${star === 1 ? "" : "s"}: ${count} review${count === 1 ? "" : "s"} (${percent}%)`,
    writeReview: "Write a review",
    signInToReview: "Sign in to write a review",
    editYourReview: "Edit your review",
    reviewAfterDelivery:
      "You can review this product once your order is delivered.",
    shareHeading: "Own this product?",
    shareBody:
      "Help other shoppers with a quick review of how it looks and lasts.",
    verifiedPurchase: "Verified purchase",
    helpfulPrompt: "Helpful?",
    helpful: (n: number) => (n === 0 ? "Yes" : `Yes (${n})`),
    helpfulLabel: (n: number, voted: boolean) =>
      `${voted ? "Remove your vote" : "Mark this review helpful"}${n > 0 ? `, ${n} found it helpful` : ""}`,
    yourReview: "Your review",
    basedOn: (n: number) =>
      n === 1 ? "Based on 1 review" : `Based on ${n} reviews`,
    showing: (from: number, to: number, total: number) =>
      total === 0
        ? "No reviews"
        : `Showing ${from}–${to} of ${total} review${total === 1 ? "" : "s"}`,
    readMore: "Read more",
    readLess: "Show less",
    loading: "Loading reviews…",
    emptyFiltered: {
      title: "No reviews match these filters",
      body: "Try another star rating or clear the filters.",
      clear: "Clear filters",
    },
    empty: {
      title: "No reviews yet",
      body: "Be the first to share how this piece looks and feels in your home.",
    },
    activeFilters: "Active review filters",
    clearAll: "Clear all",
    removeFilter: (label: string) => `Remove filter: ${label}`,
    media: {
      open: (index: number, total: number, kind: "IMAGE" | "VIDEO") =>
        `Open ${kind === "VIDEO" ? "video" : "photo"} ${index} of ${total}`,
      dialogTitle: (author: string) => `Photos and video from ${author}`,
      position: (index: number, total: number) => `${index} of ${total}`,
      previous: "Previous",
      next: "Next",
      close: "Close",
      imageAlt: (author: string, index: number) =>
        `Photo ${index} from ${author}'s review`,
    },
    sort: {
      label: "Sort",
      options: [
        { value: "newest", label: "Newest" },
        { value: "oldest", label: "Oldest" },
        { value: "highest_rating", label: "Highest rating" },
        { value: "lowest_rating", label: "Lowest rating" },
        { value: "most_helpful", label: "Most helpful" },
      ],
    },
    filter: {
      star: (n: number) => (n === 1 ? "1 star" : `${n} stars`),
      withImages: "With photos",
      withVideos: "With video",
    },
    pagination: {
      label: "Review pages",
      prev: "Previous",
      next: "Next",
      page: (page: number) => `Page ${page}`,
    },
    errors: {
      load: "Could not load reviews. Please try again.",
      helpful: "Could not update your vote.",
      selfVote: "You can't vote on your own review.",
      unavailable: "Reviews are unavailable right now.",
    },
  },
} as const;
