import { useEffect, useState } from 'react';
import { Banknote, CheckCircle2, CreditCard, MapPin, Plus, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { addressApi, orderApi, paymentApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatINR } from '../utils/formatters.js';
import { Loader } from '../components/common/Loader.jsx';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, summary, clearCartState, syncCart } = useCart();
  const { showToast } = useToast();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [placingOrder, setPlacingOrder] = useState(false);

  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    pincode: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    addressType: 'Home'
  });

  useEffect(() => {
    syncCart();
  }, [syncCart]);

  useEffect(() => {
    let active = true;
    setLoadingAddresses(true);
    addressApi
      .list()
      .then((res) => {
        if (!active) return;
        const list = res.addresses || [];
        setAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) setSelectedAddressId(def._id);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingAddresses(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await addressApi.create({ ...newAddress, isDefault: addresses.length === 0 });
      setAddresses((prev) => [res.address, ...prev]);
      setSelectedAddressId(res.address._id);
      setShowNewAddress(false);
      showToast('Delivery address saved.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save address.', 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      showToast('Please select or add a delivery address.', 'error');
      return;
    }
    if (!items.length) {
      showToast('Your Kart is empty.', 'error');
      return;
    }

    setPlacingOrder(true);
    try {
      if (paymentMethod === 'COD') {
        const res = await orderApi.createCod({ addressId: selectedAddressId });
        clearCartState();
        showToast('Order placed successfully!');
        navigate(`/order-confirmation/${res.order._id}`, { state: { order: res.order } });
        return;
      }

      // Razorpay Sandbox flow (never collects raw card or CVV in ADKart)
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        showToast('Unable to load Razorpay Checkout SDK. Please try again.', 'error');
        setPlacingOrder(false);
        return;
      }

      const rzpInit = await paymentApi.createRazorpayOrder(selectedAddressId);

      const options = {
        key: rzpInit.keyId,
        amount: rzpInit.amount,
        currency: rzpInit.currency,
        name: 'ADKart Marketplace',
        description: 'Everything You Need, One Kart Away.',
        order_id: rzpInit.razorpayOrderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || ''
        },
        theme: {
          color: '#101F3D'
        },
        modal: {
          ondismiss: () => {
            setPlacingOrder(false);
            showToast('Payment was cancelled before completion.', 'info');
          }
        },
        handler: async (response) => {
          try {
            const verified = await paymentApi.verifyRazorpay({
              addressId: selectedAddressId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            clearCartState();
            showToast('Payment verified & order confirmed!');
            navigate(`/order-confirmation/${verified.order._id}`, {
              state: { order: verified.order }
            });
          } catch (verifyErr) {
            showToast(
              verifyErr.response?.data?.message || 'Backend payment verification failed.',
              'error'
            );
            setPlacingOrder(false);
          }
        }
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', (resp) => {
        showToast(resp.error?.description || 'Razorpay payment failed.', 'error');
        setPlacingOrder(false);
      });
      razorpayInstance.open();
    } catch (err) {
      showToast(err.response?.data?.message || 'Checkout failed.', 'error');
      setPlacingOrder(false);
    }
  };

  if (!items.length) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-8">
          <h1 className="text-xl font-bold text-adkart-navy">Your Kart is empty</h1>
          <p className="text-sm text-adkart-muted mt-2">
            Add items to your Kart before proceeding to checkout.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-2xl font-extrabold text-adkart-navy mb-5">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Delivery Address */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="text-adkart-orange" size={20} />
                <h2 className="text-base font-extrabold text-adkart-navy">
                  1. Select Delivery Address
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewAddress((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-bold text-adkart-orange hover:underline"
              >
                <Plus size={14} /> Add New
              </button>
            </div>

            {showNewAddress && (
              <form
                onSubmit={handleAddAddress}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Full Name"
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress((p) => ({ ...p, fullName: e.target.value }))}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                  <input
                    required
                    maxLength={10}
                    placeholder="10-digit Phone"
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                  <input
                    required
                    maxLength={6}
                    placeholder="6-digit Pincode"
                    value={newAddress.pincode}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                  <input
                    required
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Flat / House / Street"
                    value={newAddress.addressLine1}
                    onChange={(e) => setNewAddress((p) => ({ ...p, addressLine1: e.target.value }))}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                  <input
                    required
                    placeholder="State"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-adkart-navy text-white text-xs font-semibold px-4 py-2 rounded-lg"
                >
                  Save & Use Address
                </button>
              </form>
            )}

            {loadingAddresses ? (
              <Loader label="Loading saved addresses..." />
            ) : addresses.length === 0 ? (
              <p className="text-sm text-adkart-muted">
                No address found. Click “Add New” above to enter your delivery address.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const active = selectedAddressId === addr._id;
                  return (
                    <label
                      key={addr._id}
                      className={`cursor-pointer rounded-xl border p-4 block transition ${
                        active
                          ? 'border-adkart-orange bg-orange-50/30 ring-1 ring-adkart-orange'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="deliveryAddress"
                          checked={active}
                          onChange={() => setSelectedAddressId(addr._id)}
                          className="mt-1 accent-adkart-orange"
                        />
                        <div className="text-xs space-y-1">
                          <p className="text-sm font-bold text-adkart-navy">{addr.fullName}</p>
                          <p className="text-adkart-ink">
                            {addr.addressLine1}
                            {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}, {addr.city},{' '}
                            {addr.state} - {addr.pincode}
                          </p>
                          <p className="text-adkart-muted">Mobile: {addr.phone}</p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          {/* Step 2: Payment Method */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-base font-extrabold text-adkart-navy">2. Payment Method</h2>

            <div className="space-y-3">
              <label
                className={`cursor-pointer flex items-start gap-3 p-4 rounded-xl border transition ${
                  paymentMethod === 'COD'
                    ? 'border-adkart-orange bg-orange-50/30 ring-1 ring-adkart-orange'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 accent-adkart-orange"
                />
                <Banknote className="text-emerald-600 shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="text-sm font-bold text-adkart-navy">Cash on Delivery (COD)</p>
                  <p className="text-xs text-adkart-muted mt-0.5">
                    Pay with cash or UPI at your doorstep upon delivery.
                  </p>
                </div>
              </label>

              <label
                className={`cursor-pointer flex items-start gap-3 p-4 rounded-xl border transition ${
                  paymentMethod === 'RAZORPAY'
                    ? 'border-adkart-orange bg-orange-50/30 ring-1 ring-adkart-orange'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'RAZORPAY'}
                  onChange={() => setPaymentMethod('RAZORPAY')}
                  className="mt-1 accent-adkart-orange"
                />
                <CreditCard className="text-adkart-navy shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="text-sm font-bold text-adkart-navy">
                    Razorpay Sandbox (UPI / Cards / NetBanking)
                  </p>
                  <p className="text-xs text-adkart-muted mt-0.5">
                    Processed securely via Razorpay Checkout with backend HMAC signature verification. ADKart never stores card or CVV details.
                  </p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Summary & Place Order */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 sticky top-28">
          <h2 className="text-base font-extrabold text-adkart-navy border-b border-slate-100 pb-3">
            Order Review ({summary.totalItems} items)
          </h2>

          <ul className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
            {items.map((item) => (
              <li key={item.product} className="py-2 flex justify-between gap-2">
                <span className="text-adkart-ink truncate">
                  {item.title} × {item.quantity}
                </span>
                <span className="font-bold text-adkart-navy shrink-0">
                  {formatINR(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 text-sm border-t border-slate-100 pt-3">
            <div className="flex justify-between">
              <dt className="text-adkart-muted">Items Subtotal</dt>
              <dd>{formatINR(summary.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-adkart-muted">Delivery</dt>
              <dd>{summary.shippingFee === 0 ? 'FREE' : formatINR(summary.shippingFee)}</dd>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-extrabold text-adkart-navy">
              <dt>Order Total</dt>
              <dd>{formatINR(summary.totalAmount)}</dd>
            </div>
          </dl>

          <button
            type="button"
            disabled={placingOrder || !selectedAddressId}
            onClick={handlePlaceOrder}
            className="w-full bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold py-3 rounded-xl text-sm transition disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={17} />
            {placingOrder
              ? 'Processing...'
              : paymentMethod === 'COD'
              ? 'Place Order (Cash on Delivery)'
              : 'Pay via Razorpay Sandbox'}
          </button>

          <p className="text-[11px] text-adkart-muted flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-600" />
            Verified server-side pricing & atomic stock reservation
          </p>
        </aside>
      </div>
    </div>
  );
}
