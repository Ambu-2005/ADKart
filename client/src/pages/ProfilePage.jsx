import { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, Plus, Trash2, User } from 'lucide-react';
import { addressApi, authApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ConfirmModal } from '../components/common/ConfirmModal.jsx';
import { Loader } from '../components/common/Loader.jsx';

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  pincode: '',
  addressLine1: '',
  addressLine2: '',
  landmark: '',
  city: '',
  state: '',
  addressType: 'Home',
  isDefault: false
};

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setProfileForm({ name: user?.name || '', phone: user?.phone || '' });
  }, [user]);

  const fetchAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const res = await addressApi.list();
      setAddresses(res.addresses || []);
    } catch {
      setAddresses([]);
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile(profileForm);
      setUser(res.user);
      showToast('Profile updated.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await addressApi.update(editingId, addressForm);
        showToast('Address updated.');
      } else {
        await addressApi.create(addressForm);
        showToast('Address saved.');
      }
      setShowAddressForm(false);
      setEditingId(null);
      setAddressForm(EMPTY_ADDRESS);
      fetchAddresses();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save address.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await addressApi.remove(deleteTarget._id);
      showToast('Address deleted.', 'info');
      setDeleteTarget(null);
      fetchAddresses();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <h1 className="text-2xl font-extrabold text-adkart-navy">Your Profile & Saved Addresses</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile Details */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <User className="text-adkart-orange" size={20} />
            <h2 className="text-base font-bold text-adkart-navy">Account Information</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-adkart-muted mb-1">Full Name</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-adkart-orange"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-adkart-muted mb-1">Email</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-adkart-muted"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-adkart-muted mb-1">Phone</label>
              <input
                type="tel"
                maxLength={10}
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))
                }
                placeholder="10-digit mobile number"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-adkart-orange"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="bg-adkart-navy hover:bg-adkart-navy-light text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </section>

        {/* Address Book */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <MapPin className="text-adkart-orange" size={20} />
              <h2 className="text-base font-bold text-adkart-navy">Saved Delivery Addresses</h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setAddressForm(EMPTY_ADDRESS);
                setShowAddressForm((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-semibold px-3.5 py-2 rounded-lg text-xs transition"
            >
              <Plus size={15} /> Add New Address
            </button>
          </div>

          {showAddressForm && (
            <form
              onSubmit={handleSaveAddress}
              className="border border-orange-200 bg-orange-50/30 rounded-xl p-4 space-y-3"
            >
              <h3 className="text-sm font-bold text-adkart-navy">
                {editingId ? 'Edit Address' : 'New Delivery Address'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Recipient Full Name"
                  value={addressForm.fullName}
                  onChange={(e) => setAddressForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
                <input
                  required
                  maxLength={10}
                  placeholder="10-digit Mobile Number"
                  value={addressForm.phone}
                  onChange={(e) =>
                    setAddressForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))
                  }
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
                <input
                  required
                  maxLength={6}
                  placeholder="6-digit Pincode"
                  value={addressForm.pincode}
                  onChange={(e) =>
                    setAddressForm((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))
                  }
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
                <select
                  value={addressForm.addressType}
                  onChange={(e) => setAddressForm((p) => ({ ...p, addressType: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <input
                required
                placeholder="Flat / House No. / Building / Street"
                value={addressForm.addressLine1}
                onChange={(e) => setAddressForm((p) => ({ ...p, addressLine1: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  placeholder="Area / Landmark (optional)"
                  value={addressForm.addressLine2}
                  onChange={(e) => setAddressForm((p) => ({ ...p, addressLine2: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
                <input
                  required
                  placeholder="City"
                  value={addressForm.city}
                  onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
                <input
                  required
                  placeholder="State"
                  value={addressForm.state}
                  onChange={(e) => setAddressForm((p) => ({ ...p, state: e.target.value }))}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-adkart-ink">
                <input
                  type="checkbox"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm((p) => ({ ...p, isDefault: e.target.checked }))}
                  className="accent-adkart-orange"
                />
                Set as default delivery address
              </label>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-adkart-orange hover:bg-adkart-orange-hover text-white font-semibold px-4 py-2 rounded-lg text-xs"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {loadingAddresses ? (
            <Loader label="Loading addresses..." />
          ) : addresses.length === 0 ? (
            <p className="text-sm text-adkart-muted py-4">
              No saved addresses yet. Add one for faster checkout.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  className={`rounded-xl border p-4 space-y-2 ${
                    addr.isDefault ? 'border-adkart-orange bg-orange-50/20' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-adkart-navy">
                      {addr.addressType}
                    </span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 size={12} /> Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-adkart-navy">{addr.fullName}</p>
                  <p className="text-xs text-adkart-ink leading-relaxed">
                    {addr.addressLine1}
                    {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                    <br />
                    {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                  <p className="text-xs text-adkart-muted">Phone: {addr.phone}</p>

                  <div className="pt-2 flex flex-wrap gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(addr._id);
                        setAddressForm({ ...EMPTY_ADDRESS, ...addr });
                        setShowAddressForm(true);
                      }}
                      className="text-adkart-navy hover:text-adkart-orange"
                    >
                      Edit
                    </button>
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={async () => {
                          await addressApi.setDefault(addr._id);
                          showToast('Default address updated.');
                          fetchAddresses();
                        }}
                        className="text-emerald-700 hover:underline"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(addr)}
                      className="text-red-600 hover:underline inline-flex items-center gap-1 ml-auto"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Address"
        message={`Remove delivery address for ${deleteTarget?.fullName}?`}
        confirmLabel="Delete Address"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
