'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { formatINRPrecise } from '@/lib/utils';

// Theme: #4B087A (royal purple), #F7B900 (gold), #FFF5E8 (ivory), #24052F (deep plum), #D9B4E8 (lavender)
const INK = '#24052F';          // primary text
const INK_SOFT = '#7A6685';     // muted text (derived plum-gray)
const PEACH = '#F7B900';        // accent (gold) - ring around the success icon
const PEACH_WASH = '#F3E6F8';   // icon circle background (light lavender)
const LINE = '#D9B4E8';         // borders (lavender)
const PAPER = '#FFF5E8';        // page background (ivory)
const PURPLE = '#4B087A';       // royal purple (success icon, total)
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => setOrder(d.order));
  }, [id]);

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center text-sm" style={{ color: INK_SOFT }}>
        Loading…
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-5 py-20 text-center" style={{ background: PAPER }}>
      <div
        className="inline-flex items-center justify-center w-16 h-16 mb-5"
        style={{ background: PEACH_WASH, border: `1px solid ${PEACH}`, borderRadius: '50%' }}
      >
        <CheckCircle2 size={30} strokeWidth={1.5} style={{ color: PURPLE }} />
      </div>

      <h1 className="text-[24px] sm:text-[28px]" style={{ fontFamily: FONT_SERIF, color: INK }}>
        Order placed successfully
      </h1>

      <div className="mt-6 pt-6 max-w-xs mx-auto space-y-2 text-sm" style={{ borderTop: `1px solid ${LINE}` }}>
        <p style={{ color: INK_SOFT }}>
          Order Number <span style={{ color: INK }}>— {order.orderNumber}</span>
        </p>
        <div className="space-y-1.5 pt-2 text-left">
          <div className="flex justify-between gap-3" style={{ color: INK_SOFT }}>
            <span>Product Amount (excluding tax)</span>
            <span>{formatINRPrecise(order.taxBreakdown?.baseAmount ?? order.subtotal)}</span>
          </div>
          <div className="flex justify-between" style={{ color: INK_SOFT }}>
            <span>Tax Amount</span><span>{formatINRPrecise(order.taxBreakdown?.taxAmount || 0)}</span>
          </div>
          <div className="flex justify-between" style={{ color: INK_SOFT }}>
            <span>Product Total (including tax)</span><span>{formatINRPrecise(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between" style={{ color: INK_SOFT }}>
              <span>Discount</span><span>−{formatINRPrecise(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between" style={{ color: INK_SOFT }}>
            <span>Shipping</span><span>{order.shippingFee ? formatINRPrecise(order.shippingFee) : 'Free'}</span>
          </div>
          <div className="flex justify-between border-t pt-2 font-semibold" style={{ color: PURPLE }}>
            <span>Grand Total</span><span>{formatINRPrecise(order.total)}</span>
          </div>
        </div>
      </div>

      <p className="text-xs mt-5" style={{ color: INK_SOFT }}>
        We&rsquo;ll send updates to {order.customer?.phone}
      </p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center mt-9">
        <Link
          href={`/invoice/${order._id}`}
          className="px-6 py-3 text-sm font-medium transition-opacity active:opacity-70"
          style={{ border: `1px solid ${PURPLE}`, color: PURPLE, background: PAPER, borderRadius: '4px' }}
        >
          View Invoice
        </Link>
        <Link
          href="/"
          className="px-6 py-3 text-sm font-semibold transition-opacity active:opacity-80"
          style={{ background: '#F7B900', color: INK, borderRadius: '4px' }}
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}