import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { formatPrice } from '../components/ServiceCard';
import './Payment.css';

// ── Konfigurasi metode pembayaran ──────────────────────────────
// QR code & nomor rekening bisa diganti cukup dengan mengganti
// file di frontend/public/payment-qr/ (dana.jpg, gopay.jpg) atau
// nilai di bawah ini — tidak perlu sentuh kode lain.
const SEABANK_ACCOUNT = {
  bank:    'SeaBank',
  name:    'Nazmi',
  number:  '901729423506',
};

const QR_METHODS = {
  dana:  { label: 'DANA',  icon: '💙', qr: '/payment-qr/dana.jpg',  app: 'DANA' },
  gopay: { label: 'GoPay', icon: '🟢', qr: '/payment-qr/gopay.jpg', app: 'GoPay/Gojek' },
};

const PAYMENT_METHODS = [
  { id: 'seabank', label: 'SeaBank',               icon: '🏦', desc: 'Transfer manual ke rekening SeaBank',  type: 'bank' },
  { id: 'dana',    label: 'DANA',                  icon: '💙', desc: 'Scan QR code via aplikasi DANA',       type: 'qr'   },
  { id: 'gopay',   label: 'GoPay',                 icon: '🟢', desc: 'Scan QR code via aplikasi GoPay',      type: 'qr'   },
  { id: 'cash',    label: 'Cash — Bayar di Lokasi',icon: '💵', desc: 'Datang langsung ke toko kami',         type: 'cash' },
];

// Google Maps embed — diresolve dari https://maps.app.goo.gl/am7HcQ2PRcqbiN4N6
const MAPS_LAT = -6.5896407;
const MAPS_LNG = 106.632871;
const MAPS_EMBED_URL = `https://www.google.com/maps?q=${MAPS_LAT},${MAPS_LNG}&z=16&output=embed`;
const MAPS_LINK = 'https://maps.app.goo.gl/am7HcQ2PRcqbiN4N6';

const MAX_PROOF_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_PROOF_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

export default function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [order, setOrder]             = useState(null);
  const [loading, setLoading]         = useState(true);
  const [selectedMethod, setSelected] = useState('');

  // Bukti pembayaran (untuk seabank/dana/gopay)
  const [proofFile, setProofFile]     = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [fileError, setFileError]     = useState('');
  const [copied, setCopied]           = useState(false);

  const [submitting, setSubmitting]   = useState(false);
  const [success, setSuccess]         = useState(false);
  const [resultType, setResultType]   = useState(''); // 'cash' | 'proof'
  const [error, setError]             = useState('');

  useEffect(() => {
    document.title = 'Payment – LeafnCraft';
    api.get(`/orders/${id}`).then(res => {
      setOrder(res.data.order);
      setLoading(false);
    }).catch(() => navigate('/dashboard'));
  }, [id, navigate]);

  // ── Pilih metode: reset bukti & error setiap ganti metode ──────
  const handleSelectMethod = (methodId) => {
    setSelected(methodId);
    setProofFile(null);
    setProofPreview('');
    setFileError('');
    setError('');
  };

  // ── Salin nomor rekening ────────────────────────────────────────
  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(SEABANK_ACCOUNT.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Gagal menyalin nomor rekening');
    }
  };

  // ── Pilih file bukti pembayaran ─────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileError('');

    if (!ALLOWED_PROOF_TYPES.includes(file.type)) {
      setFileError('Format file harus JPG, JPEG, atau PNG');
      return;
    }
    if (file.size > MAX_PROOF_SIZE) {
      setFileError('Ukuran file maksimal 5 MB');
      return;
    }

    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  };

  const handleRemoveFile = () => {
    setProofFile(null);
    setProofPreview('');
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ── Submit: Cash ─────────────────────────────────────────────────
  const handleCashConfirm = async () => {
    setSubmitting(true);
    setError('');
    try {
      await api.put(`/orders/${id}/pay`, { payment_method: 'cash' });
      setResultType('cash');
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengonfirmasi pesanan. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Submit: Upload bukti transfer (seabank/dana/gopay) ────────────
  const handleSubmitProof = async () => {
    if (!proofFile) {
      setFileError('Silakan upload bukti pembayaran terlebih dahulu');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('payment_method', selectedMethod);
      formData.append('proof', proofFile);

      await api.post(`/orders/${id}/payment-proof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setResultType('proof');
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengirim bukti pembayaran. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (!selectedMethod) { setError('Pilih metode pembayaran terlebih dahulu'); return; }
    if (selectedMethod === 'cash') handleCashConfirm();
    else handleSubmitProof();
  };

  if (loading) return (
    <div className="page-wrapper">
      <div className="loading-screen"><div className="spinner spinner-lg" /></div>
    </div>
  );

  // ═══════════════════════════════════════════════════════════════
  //   SUCCESS SCREENS
  // ═══════════════════════════════════════════════════════════════

  // ── Success: Cash ──
  if (success && resultType === 'cash') return (
    <div className="page-wrapper">
      <div className="container payment-success animate-fade-up">
        <div className="success-animation"><div className="success-checkmark">📍</div></div>
        <h2>Pesanan Dikonfirmasi!</h2>
        <p>
          Pesanan <strong>#{order.id.slice(0,8).toUpperCase()}</strong> sudah tercatat.
          Datang ke lokasi kami untuk menyelesaikan pembayaran — tunjukkan ID pesanan ini.
        </p>
        <div className="payment-success-meta">
          <div><span>Total Tagihan</span><strong>{formatPrice(order.total_price)}</strong></div>
          <div><span>Metode</span><strong>💵 Cash di Lokasi</strong></div>
          <div><span>Status Bayar</span><span className="badge badge-unpaid">Belum Dibayar</span></div>
          <div><span>Status Pesanan</span><span className="badge badge-pending">Pending</span></div>
        </div>

        <div className="bank-info" style={{textAlign:'left', marginBottom: 20}}>
          <h5>📍 Lokasi Pembayaran</h5>
          <div className="bank-detail"><span>Alamat</span><strong>Jl. Barengkok, Kab. Bogor</strong></div>
          <div className="bank-detail"><span>Jam Buka</span><strong>Senin–Jumat, 09.00–18.00 WIB</strong></div>
          <div className="bank-detail"><span>WhatsApp</span><strong>+62 857-7710-1576</strong></div>
          <p className="bank-note">ℹ️ Admin akan mengkonfirmasi pembayaran setelah Anda hadir di lokasi.</p>
        </div>

        <div className="maps-embed-wrap">
          <iframe
            src={MAPS_EMBED_URL}
            width="100%" height="220" style={{ border: 0 }}
            loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            title="Lokasi LeafnCraft"
          />
        </div>
        <a href={MAPS_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{width:'100%', marginTop: 10, marginBottom: 24}}>
          🗺️ Buka di Google Maps
        </a>

        <Link to="/dashboard" className="btn btn-primary btn-lg">📦 Lihat Pesanan Saya</Link>
      </div>
    </div>
  );

  // ── Success: Bukti pembayaran terkirim (menunggu verifikasi) ──
  if (success && resultType === 'proof') return (
    <div className="page-wrapper">
      <div className="container payment-success animate-fade-up">
        <div className="success-animation"><div className="success-checkmark" style={{background:'#D4720A'}}>⏳</div></div>
        <h2>Menunggu Verifikasi</h2>
        <p>
          Bukti pembayaran untuk pesanan <strong>#{order.id.slice(0,8).toUpperCase()}</strong> sudah
          terkirim. Admin akan memverifikasi dalam waktu 1–2 jam.
        </p>
        <div className="payment-success-meta">
          <div><span>Total Tagihan</span><strong>{formatPrice(order.total_price)}</strong></div>
          <div><span>Metode</span><strong>{PAYMENT_METHODS.find(m=>m.id===selectedMethod)?.label}</strong></div>
          <div><span>Status Bayar</span><span className="badge badge-pending_verification">Menunggu Verifikasi</span></div>
        </div>
        <Link to="/dashboard" className="btn btn-primary btn-lg">📦 Lacak Pesanan</Link>
      </div>
    </div>
  );

  // ═══════════════════════════════════════════════════════════════
  //   PAYMENT FORM
  // ═══════════════════════════════════════════════════════════════
  const selectedInfo = PAYMENT_METHODS.find(m => m.id === selectedMethod);

  return (
    <div className="page-wrapper">
      <div className="payment-page">
        <div className="container">

          <div className="breadcrumb">
            <Link to="/dashboard">My Orders</Link>
            <span>›</span>
            <span>Payment</span>
          </div>

          <div className="payment-layout">

            {/* ── Order Summary ── */}
            <div className="card payment-summary">
              <div className="card-header"><h4>📋 Ringkasan Pesanan</h4></div>
              <div className="card-body">
                <div className="order-summary-item">
                  <span className="summary-label">Order ID</span>
                  <span className="summary-value mono">#{order.id.slice(0,8).toUpperCase()}</span>
                </div>
                <div className="order-summary-item">
                  <span className="summary-label">Layanan</span>
                  <span className="summary-value">{order.service_name}</span>
                </div>
                <div className="order-summary-item">
                  <span className="summary-label">Kategori</span>
                  <span className="summary-value">{order.service_category}</span>
                </div>
                <div className="order-summary-item">
                  <span className="summary-label">Jumlah</span>
                  <span className="summary-value">{order.quantity}x</span>
                </div>
                <div className="summary-divider" />
                <div className="order-summary-item total">
                  <span className="summary-label">Total</span>
                  <span className="summary-total">{formatPrice(order.total_price)}</span>
                </div>
              </div>
            </div>

            {/* ── Payment Methods ── */}
            <div className="card">
              <div className="card-header"><h4>💳 Pilih Metode Pembayaran</h4></div>
              <div className="card-body">

                {error && <div className="alert alert-error" style={{marginBottom:16}}>⚠️ {error}</div>}

                {/* Card selection — radio style */}
                <div className="payment-methods">
                  {PAYMENT_METHODS.map(m => (
                    <div
                      key={m.id}
                      className={`payment-method-card ${selectedMethod === m.id ? 'selected' : ''} ${m.type === 'cash' ? 'cash-method' : ''}`}
                      onClick={() => handleSelectMethod(m.id)}
                      role="radio"
                      aria-checked={selectedMethod === m.id}
                      tabIndex={0}
                    >
                      <span className="pm-icon">{m.icon}</span>
                      <div className="pm-info">
                        <div className="pm-name">{m.label}</div>
                        <div className="pm-desc">{m.desc}</div>
                      </div>
                      <div className={`pm-radio ${selectedMethod === m.id ? 'checked' : ''}`}>
                        {selectedMethod === m.id && <div className="pm-radio-dot" />}
                      </div>
                    </div>
                  ))}
                </div>

                {/* ── Hanya tampilkan detail metode yang dipilih ── */}

                {/* SeaBank — info rekening + tombol salin */}
                {selectedMethod === 'seabank' && (
                  <div className="bank-info animate-fade">
                    <h5>🏦 Transfer ke Rekening SeaBank</h5>
                    <div className="bank-detail"><span>Bank</span><strong>{SEABANK_ACCOUNT.bank}</strong></div>
                    <div className="bank-detail"><span>Nama Pemilik</span><strong>{SEABANK_ACCOUNT.name}</strong></div>
                    <div className="bank-detail account-number-row">
                      <span>Nomor Rekening</span>
                      <div className="account-copy-wrap">
                        <strong className="account-number">{SEABANK_ACCOUNT.number}</strong>
                        <button type="button" className="btn-copy" onClick={handleCopyAccount}>
                          {copied ? '✓ Tersalin' : '📋 Salin'}
                        </button>
                      </div>
                    </div>
                    <div className="bank-detail"><span>Total Transfer</span><strong className="bank-amount">{formatPrice(order.total_price)}</strong></div>
                    <p className="bank-note">
                      ℹ️ Silakan transfer sesuai total pembayaran dan unggah bukti transfer setelah pembayaran selesai.
                    </p>
                  </div>
                )}

                {/* DANA / GoPay — QR Code + instruksi */}
                {(selectedMethod === 'dana' || selectedMethod === 'gopay') && (
                  <div className="bank-info animate-fade qr-method-info">
                    <h5>{QR_METHODS[selectedMethod].icon} Scan QR {QR_METHODS[selectedMethod].label}</h5>

                    <div className="qr-preview-wrap">
                      <img
                        src={QR_METHODS[selectedMethod].qr}
                        alt={`QR Code ${QR_METHODS[selectedMethod].label}`}
                        className="qr-preview-image"
                      />
                    </div>

                    <ol className="qr-instructions">
                      <li>Buka aplikasi {QR_METHODS[selectedMethod].app}</li>
                      <li>Pilih <strong>Scan</strong> {selectedMethod === 'gopay' && <>atau <strong>Bayar</strong></>}</li>
                      <li>Scan QR Code di atas</li>
                      <li>Selesaikan pembayaran</li>
                    </ol>

                    <div className="bank-detail">
                      <span>Total Pembayaran</span>
                      <strong className="bank-amount">{formatPrice(order.total_price)}</strong>
                    </div>
                    <p className="bank-note">
                      ℹ️ Setelah membayar, unggah bukti transaksi pada form di bawah.
                    </p>
                  </div>
                )}

                {/* ── Upload Bukti Pembayaran — untuk seabank/dana/gopay ── */}
                {(selectedMethod === 'seabank' || selectedMethod === 'dana' || selectedMethod === 'gopay') && (
                  <div className="proof-upload-section animate-fade">
                    <h5 className="proof-upload-title">📤 Upload Bukti Pembayaran</h5>

                    {!proofFile ? (
                      <label className="proof-upload-zone">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/jpg,image/png"
                          onChange={handleFileChange}
                          hidden
                        />
                        <span className="upload-icon">📎</span>
                        <p>Klik untuk pilih file bukti transfer</p>
                        <span className="upload-hint">JPG, JPEG, atau PNG — maks 5 MB</span>
                      </label>
                    ) : (
                      <div className="proof-preview-card">
                        <img src={proofPreview} alt="Preview bukti pembayaran" className="proof-preview-img" />
                        <div className="proof-file-info">
                          <span className="proof-file-name">📄 {proofFile.name}</span>
                          <span className="proof-file-size">{(proofFile.size / 1024).toFixed(0)} KB</span>
                        </div>
                        <button type="button" className="proof-remove-btn" onClick={handleRemoveFile}>
                          ✕ Hapus & Pilih Ulang
                        </button>
                      </div>
                    )}

                    {fileError && <p className="proof-error">⚠️ {fileError}</p>}
                  </div>
                )}

                {/* ── Cash — info lokasi + Google Maps ── */}
                {selectedMethod === 'cash' && (
                  <div className="bank-info animate-fade">
                    <h5>📍 Informasi Lokasi Pembayaran</h5>
                    <div className="bank-detail"><span>Alamat</span><strong>Jl. Barengkok, Kab. Bogor</strong></div>
                    <div className="bank-detail"><span>Jam Buka</span><strong>Senin–Jumat, 09.00–18.00 WIB</strong></div>
                    <div className="bank-detail"><span>WhatsApp</span><strong>+62 857-7710-1576</strong></div>
                    <div className="bank-detail"><span>Total Tagihan</span><strong className="bank-amount">{formatPrice(order.total_price)}</strong></div>

                    <div className="maps-embed-wrap">
                      <iframe
                        src={MAPS_EMBED_URL}
                        width="100%" height="200" style={{ border: 0 }}
                        loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                        title="Lokasi LeafnCraft"
                      />
                    </div>
                    <a href={MAPS_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{width:'100%', marginTop: 10}}>
                      🗺️ Buka di Google Maps
                    </a>

                    <p className="bank-note" style={{marginTop:12}}>
                      ℹ️ Pesanan akan tercatat dengan status menunggu pembayaran.
                      Admin akan mengkonfirmasi setelah Anda datang dan membayar di lokasi.
                    </p>
                  </div>
                )}

                <div className="payment-actions">
                  <Link to="/dashboard" className="btn btn-secondary">Batal</Link>
                  <button
                    className="btn btn-primary"
                    onClick={handleSubmit}
                    disabled={!selectedMethod || submitting}
                  >
                    {submitting
                      ? <><span className="spinner" style={{width:16,height:16,borderWidth:2}} /> Memproses...</>
                      : selectedMethod === 'cash'
                        ? '📍 Konfirmasi — Saya Akan ke Lokasi'
                        : '📤 Kirim Bukti Pembayaran'
                    }
                  </button>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
