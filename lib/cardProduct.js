import { applyDiscount, isDiscountLive } from '@/lib/discount';

// ProductCard is a client component, so every field passed to it is serialized
// into the page HTML. The card only needs the first variant and its first
// image, so we send just that instead of the whole product document.
//
// Any product with an active discount passes `discount` (so ProductCard can
// enforce start/end times on the client too) and computes `discountPrice`
// whenever the discount is currently live.
export function toCardProduct(p) {
  const v = p.variants?.[0];
  const base = {
    _id: String(p._id),
    slug: p.slug,
    name: p.name,
    basePrice: p.basePrice,
    variants: v ? [{ ...v, images: v.images?.slice(0, 1) }] : [],
    href: `/product/${p.slug}`,
  };

  if (p.discount?.isActive && Number(p.discount.value) > 0) {
    base.discount = p.discount;
    if (isDiscountLive(p)) {
      base.discountPrice = applyDiscount(p.basePrice, p.discount);
    }
  }
  return base;
}