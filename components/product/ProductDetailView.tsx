'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  ThumbsUp,
  Truck,
  Tag,
  Bell,
  CheckCircle2,
} from 'lucide-react';
import {
  checkShippingServiceability,
  createProductReview,
  getProductDiscounts,
  getProductReviews,
  getProductStock,
  subscribeBackInStock,
  trackEvent,
  upvoteReviewHelpful,
  type Discount,
  type Product,
  type ProductReview,
  type ShippingServiceabilityResponse,
} from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { formatMoney, parseImageList, safeImageUrl } from '@/lib/currency';

export function ProductDetailView({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, loading: cartLoading } = useCart();
  const { isWishlisted, toggleItem } = useWishlist();
  const { currency } = useStore();
  const { toast } = useToast();

  const images = parseImageList(product.images);
  const fallbackImg = safeImageUrl(product.imageUrl || product.image || product.thumbnail);
  const gallery = images.length > 0 ? images : fallbackImg ? [fallbackImg] : [];

  const [activeImage, setActiveImage] = useState(gallery[0] || '');
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(product.variants?.[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);

  // Live stock
  const [inStock, setInStock] = useState(product.inStock !== false);

  // Back in stock form
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyDone, setNotifyDone] = useState(false);

  // Shipping serviceability
  const [pincode, setPincode] = useState('');
  const [serviceability, setServiceability] = useState<ShippingServiceabilityResponse | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  // Eligible coupons
  const [coupons, setCoupons] = useState<Discount[]>([]);

  // Reviews
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const activeVariant = product.variants?.find((v) => v.id === selectedVariantId) ?? null;
  const price = activeVariant?.price ?? product.price;
  const compareAt = activeVariant?.compareAtPrice ?? product.compareAtPrice ?? product.originalPrice;
  const onSale = compareAt && compareAt > price;
  const saved = isWishlisted(product.id);

  useEffect(() => {
    trackEvent('product_view', { name: product.name, price: product.price }, product.id);
    getProductStock(product.urlSlug || product.slug || product.id).then((s) => {
      if (typeof s.inStock === 'boolean') setInStock(s.inStock);
    });
    getProductDiscounts(product.urlSlug || product.slug || product.id).then(setCoupons);
    getProductReviews(product.urlSlug || product.slug || product.id).then((r) => setReviews(r.reviews));
  }, [product]);

  const handleAddToCart = async (buyNow = false) => {
    await addItem(product.id, quantity, selectedVariantId, !buyNow);
    if (buyNow) router.push('/checkout');
  };

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    setCheckingPin(true);
    try {
      const res = await checkShippingServiceability({ pincode: pincode.trim() });
      setServiceability(res);
    } catch {
      toast('Could not verify pincode', 'error');
    } finally {
      setCheckingPin(false);
    }
  };

  const handleBackInStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyEmail.trim()) return;
    try {
      await subscribeBackInStock({
        productId: product.id,
        variantId: selectedVariantId || undefined,
        email: notifyEmail.trim(),
      });
      setNotifyDone(true);
      toast('We will notify you when back in stock!', 'success');
    } catch {
      toast('Could not save notification request', 'error');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await createProductReview(product.id, {
        rating: reviewRating,
        title: reviewTitle.trim() || undefined,
        comment: reviewComment.trim(),
        authorName: reviewAuthor.trim() || undefined,
      });
      toast('Review submitted!', 'success');
      setReviewTitle('');
      setReviewComment('');
      const refreshed = await getProductReviews(product.urlSlug || product.slug || product.id);
      setReviews(refreshed.reviews);
    } catch {
      toast('Could not submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleHelpful = async (reviewId: string) => {
    try {
      const res = await upvoteReviewHelpful(product.id, reviewId);
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId ? { ...r, helpfulCount: res.helpfulCount ?? (r.helpfulCount || 0) + 1 } : r
        )
      );
    } catch {
      // ignore
    }
  };

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : product.rating || 0;

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/5] w-full overflow-hidden rounded-lg bg-[var(--color-surface)]">
            {activeImage ? (
              <img src={activeImage} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm text-[var(--color-muted)]">
                No image available
              </div>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`aspect-square overflow-hidden rounded-md border-2 ${
                    activeImage === img ? 'border-[var(--color-fg)]' : 'border-transparent'
                  } bg-[var(--color-surface)]`}
                >
                  <img src={img} alt={`${product.name} ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold">{product.name}</h1>

          <div className="mt-3 flex items-center gap-3">
            <span className="text-xl font-semibold">{formatMoney(price, currency)}</span>
            {onSale && (
              <span className="text-base text-[var(--color-muted)] line-through">
                {formatMoney(compareAt, currency)}
              </span>
            )}
            {reviews.length > 0 && (
              <span className="ml-auto inline-flex items-center gap-1 text-sm">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {avgRating.toFixed(1)} ({reviews.length})
              </span>
            )}
          </div>

          {product.sku && <p className="mt-1 text-xs text-[var(--color-muted)]">SKU: {product.sku}</p>}

          {product.description && (
            <div className="mt-6 text-sm leading-relaxed text-[var(--color-muted)] whitespace-pre-line">
              {product.description}
            </div>
          )}

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="mt-6">
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2">Variant</label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const label = v.title || v.name || v.sku || 'Option';
                  const active = selectedVariantId === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`rounded border px-4 py-2 text-sm font-medium transition ${
                        active
                          ? 'border-[var(--color-fg)] bg-[var(--color-fg)] text-[var(--color-bg)]'
                          : 'border-[var(--color-border)] hover:border-[var(--color-fg)]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          {inStock ? (
            <div className="mt-7 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded border border-[var(--color-border)]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-3 hover:bg-[var(--color-surface)]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 text-sm font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-3 py-3 hover:bg-[var(--color-surface)]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={cartLoading}
                  onClick={() => handleAddToCart(false)}
                  className="btn-primary flex-1 py-3"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to cart
                </button>

                <button
                  type="button"
                  onClick={() => toggleItem(product.id)}
                  aria-label="Wishlist"
                  className="rounded border border-[var(--color-border)] p-3 hover:border-[var(--color-fg)]"
                >
                  <Heart className={`h-5 w-5 ${saved ? 'fill-[var(--color-danger)] text-[var(--color-danger)]' : ''}`} />
                </button>
              </div>

              <button
                type="button"
                disabled={cartLoading}
                onClick={() => handleAddToCart(true)}
                className="btn-secondary w-full py-3"
              >
                Buy it now
              </button>
            </div>
          ) : (
            <div className="mt-7 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold mb-2">
                <Bell className="h-4 w-4" />
                Out of stock — Notify me
              </div>
              {notifyDone ? (
                <p className="text-sm text-[var(--color-success)] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> You are on the restock waitlist!
                </p>
              ) : (
                <form onSubmit={handleBackInStock} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="input-field bg-[var(--color-bg)]"
                  />
                  <button type="submit" className="btn-primary shrink-0">
                    Notify me
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Eligible Coupons */}
          {coupons.length > 0 && (
            <div className="mt-6 rounded-lg border border-[var(--color-border)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Tag className="h-3.5 w-3.5" /> Available offers
              </p>
              <ul className="space-y-1.5 text-sm">
                {coupons.map((c, idx) => (
                  <li key={`${c.code}-${idx}`} className="flex items-center justify-between gap-2">
                    <span className="text-[var(--color-muted)]">{c.title || c.description || 'Special offer'}</span>
                    <code className="rounded bg-[var(--color-surface)] px-2 py-0.5 text-xs font-semibold">{c.code}</code>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Pincode Serviceability */}
          <div className="mt-6 rounded-lg border border-[var(--color-border)] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Truck className="h-3.5 w-3.5" /> Check delivery availability
            </p>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter pincode / postal code"
                className="input-field"
              />
              <button type="submit" disabled={checkingPin} className="btn-secondary shrink-0 px-4 py-2">
                {checkingPin ? 'Checking...' : 'Check'}
              </button>
            </form>
            {serviceability && (
              <p className={`mt-2 text-xs ${serviceability.serviceable ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
                {serviceability.serviceable
                  ? `Deliverable${serviceability.estimatedDays ? ` in ~${serviceability.estimatedDays} days` : ''}${serviceability.codAvailable ? ' · COD available' : ''}`
                  : serviceability.message || 'Not serviceable at this postal code.'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 border-t border-[var(--color-border)] pt-14">
        <h2 className="text-2xl font-semibold mb-8">Customer Reviews ({reviews.length})</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            {reviews.length === 0 ? (
              <p className="text-sm text-[var(--color-muted)]">No reviews yet. Be the first to share your thoughts!</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="rounded-lg border border-[var(--color-border)] p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-[var(--color-border)]'}`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[var(--color-muted)]">
                      {r.authorName || r.customerName || 'Verified buyer'}
                    </span>
                  </div>
                  {r.title && <h3 className="mt-2 text-sm font-semibold">{r.title}</h3>}
                  <p className="mt-1 text-sm text-[var(--color-muted)]">{r.comment || r.body}</p>
                  <button
                    type="button"
                    onClick={() => handleHelpful(r.id)}
                    className="mt-3 inline-flex items-center gap-1 text-xs text-[var(--color-muted)] hover:text-[var(--color-fg)]"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" /> Helpful ({r.helpfulCount || 0})
                  </button>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSubmitReview} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/40 p-6 space-y-4 h-fit">
            <h3 className="text-base font-semibold">Write a review</h3>
            <div>
              <label className="block text-xs font-medium mb-1">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-0.5"
                    aria-label={`${star} star`}
                  >
                    <Star className={`h-5 w-5 ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-[var(--color-border)]'}`} />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              placeholder="Your name"
              value={reviewAuthor}
              onChange={(e) => setReviewAuthor(e.target.value)}
              className="input-field bg-[var(--color-bg)]"
            />
            <input
              type="text"
              placeholder="Review title (optional)"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className="input-field bg-[var(--color-bg)]"
            />
            <textarea
              required
              rows={4}
              placeholder="Share your experience with this product..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="input-field bg-[var(--color-bg)]"
            />
            <button type="submit" disabled={submittingReview} className="btn-primary w-full">
              {submittingReview ? 'Submitting...' : 'Submit review'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
