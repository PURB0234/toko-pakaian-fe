import { useEffect, useState } from 'react';
import { productsApi } from './api';

const EMPTY_FORM = { nama: '', kategori: 'Atasan', ukuran: 'M', harga: '', stok: '' };

export default function ProductsPage({ onLogout }) {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1, limit: 5 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null); // null = create mode
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function fetchProducts(page = 1) {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: pagination.limit };
      if (search.trim()) params.search = search.trim();
      const data = await productsApi.getAll(params);
      setProducts(data.data);
      setPagination({ page: data.page, total: data.total, totalPages: data.totalPages, limit: data.limit });
    } catch (err) {
      setError(err.message);
      if (err.message.includes('Token') || err.message.includes('Unauthorized')) {
        onLogout();
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function openCreate() {
    setEditProduct(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  }

  function openEdit(product) {
    setEditProduct(product);
    setForm({
      nama: product.nama,
      kategori: product.kategori,
      ukuran: product.ukuran,
      harga: product.harga,
      stok: product.stok,
    });
    setFormError('');
    setShowModal(true);
  }

  function handleFormChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      const payload = {
        ...form,
        harga: Number(form.harga),
        stok: Number(form.stok),
      };
      if (editProduct) {
        await productsApi.update(editProduct.id, payload);
      } else {
        await productsApi.create(payload);
      }
      setShowModal(false);
      fetchProducts(editProduct ? pagination.page : 1);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(id) {
    try {
      await productsApi.delete(id);
      setDeleteTarget(null);
      // Jika halaman sekarang kosong setelah hapus, kembali ke halaman sebelumnya
      const newTotal = pagination.total - 1;
      const newTotalPages = Math.ceil(newTotal / pagination.limit) || 1;
      const targetPage = pagination.page > newTotalPages ? newTotalPages : pagination.page;
      fetchProducts(targetPage);
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    }
  }

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.headerTitle}>🛍️ Manajemen Produk</h2>
        <button onClick={onLogout} style={styles.logoutBtn}>Logout</button>
      </div>

      {/* Toolbar */}
      <div style={styles.toolbar}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama produk..."
          style={styles.searchInput}
        />
        <button onClick={openCreate} style={styles.addBtn}>+ Tambah Produk</button>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {/* Table */}
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Nama</th>
              <th style={styles.th}>Kategori</th>
              <th style={styles.th}>Ukuran</th>
              <th style={styles.th}>Harga</th>
              <th style={styles.th}>Stok</th>
              <th style={styles.th}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={styles.center}>Memuat data...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={7} style={styles.center}>Tidak ada produk ditemukan.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} style={styles.tr}>
                  <td style={styles.td}>{p.id}</td>
                  <td style={styles.td}>{p.nama}</td>
                  <td style={styles.td}>{p.kategori}</td>
                  <td style={styles.td}>{p.ukuran}</td>
                  <td style={styles.td}>Rp {Number(p.harga).toLocaleString('id-ID')}</td>
                  <td style={styles.td}>{p.stok}</td>
                  <td style={styles.td}>
                    <button onClick={() => openEdit(p)} style={styles.editBtn}>Edit</button>
                    <button onClick={() => setDeleteTarget(p)} style={styles.deleteBtn}>Hapus</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={styles.pagination}>
        <span style={{ color: '#666', fontSize: 13 }}>
          Total {pagination.total} produk — Halaman {pagination.page} / {pagination.totalPages}
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            disabled={pagination.page <= 1}
            onClick={() => fetchProducts(pagination.page - 1)}
            style={styles.pageBtn}
          >
            ‹ Prev
          </button>
          <button
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => fetchProducts(pagination.page + 1)}
            style={styles.pageBtn}
          >
            Next ›
          </button>
        </div>
      </div>

      {/* Modal Create/Edit */}
      {showModal && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h3 style={styles.modalTitle}>{editProduct ? 'Edit Produk' : 'Tambah Produk'}</h3>
            <form onSubmit={handleFormSubmit} style={styles.form}>
              <label style={styles.label}>Nama</label>
              <input name="nama" value={form.nama} onChange={handleFormChange} style={styles.input} required />

              <label style={styles.label}>Kategori</label>
              <select name="kategori" value={form.kategori} onChange={handleFormChange} style={styles.input}>
                <option>Atasan</option>
                <option>Bawahan</option>
                <option>Outerwear</option>
                <option>Umum</option>
              </select>

              <label style={styles.label}>Ukuran</label>
              <select name="ukuran" value={form.ukuran} onChange={handleFormChange} style={styles.input}>
                <option>XS</option>
                <option>S</option>
                <option>M</option>
                <option>L</option>
                <option>XL</option>
                <option>XXL</option>
                <option>All Size</option>
              </select>

              <label style={styles.label}>Harga (Rp)</label>
              <input
                name="harga"
                type="number"
                min="0"
                value={form.harga}
                onChange={handleFormChange}
                style={styles.input}
                required
              />

              <label style={styles.label}>Stok</label>
              <input
                name="stok"
                type="number"
                min="0"
                value={form.stok}
                onChange={handleFormChange}
                style={styles.input}
                required
              />

              {formError && <p style={styles.error}>{formError}</p>}

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                <button type="button" onClick={() => setShowModal(false)} style={styles.cancelBtn}>
                  Batal
                </button>
                <button type="submit" style={styles.addBtn} disabled={formLoading}>
                  {formLoading ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Delete */}
      {deleteTarget && (
        <div style={styles.overlay}>
          <div style={{ ...styles.modal, maxWidth: 360 }}>
            <h3 style={styles.modalTitle}>Konfirmasi Hapus</h3>
            <p style={{ color: '#555', marginBottom: 20 }}>
              Hapus produk <strong>{deleteTarget.nama}</strong>? Tindakan ini tidak bisa dibatalkan.
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setDeleteTarget(null)} style={styles.cancelBtn}>Batal</button>
              <button onClick={() => handleDelete(deleteTarget.id)} style={styles.deleteBtn}>Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 960, margin: '0 auto', padding: '24px 16px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerTitle: { margin: 0, color: '#333' },
  logoutBtn: {
    padding: '7px 18px', background: '#f5f5f5', border: '1px solid #ddd',
    borderRadius: 6, cursor: 'pointer', fontSize: 14, color: '#555',
  },
  toolbar: { display: 'flex', gap: 10, marginBottom: 16 },
  searchInput: {
    flex: 1, padding: '9px 12px', borderRadius: 6,
    border: '1px solid #ddd', fontSize: 14, outline: 'none',
  },
  addBtn: {
    padding: '9px 18px', background: '#4f8ef7', color: '#fff',
    border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600,
  },
  tableWrapper: { overflowX: 'auto', borderRadius: 8, border: '1px solid #eee' },
  table: { width: '100%', borderCollapse: 'collapse', background: '#fff' },
  thead: { background: '#f7f8fa' },
  th: { padding: '12px 14px', textAlign: 'left', fontSize: 13, color: '#888', fontWeight: 600, whiteSpace: 'nowrap' },
  tr: { borderTop: '1px solid #f0f0f0' },
  td: { padding: '11px 14px', fontSize: 14, color: '#333' },
  center: { padding: 24, textAlign: 'center', color: '#999', fontSize: 14 },
  pagination: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  pageBtn: {
    padding: '6px 14px', background: '#fff', border: '1px solid #ddd',
    borderRadius: 6, cursor: 'pointer', fontSize: 13,
  },
  editBtn: {
    marginRight: 6, padding: '5px 12px', background: '#fff3e0', color: '#e65100',
    border: '1px solid #ffcc80', borderRadius: 5, cursor: 'pointer', fontSize: 13,
  },
  deleteBtn: {
    padding: '5px 12px', background: '#fce4ec', color: '#c62828',
    border: '1px solid #ef9a9a', borderRadius: 5, cursor: 'pointer', fontSize: 13,
  },
  cancelBtn: {
    padding: '8px 16px', background: '#f5f5f5', border: '1px solid #ddd',
    borderRadius: 6, cursor: 'pointer', fontSize: 14, color: '#555',
  },
  error: { color: '#e53935', fontSize: 13, margin: '4px 0' },
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
  },
  modal: {
    background: '#fff', borderRadius: 10, padding: '28px 32px',
    width: '100%', maxWidth: 440, boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
  },
  modalTitle: { margin: '0 0 18px', color: '#333' },
  form: { display: 'flex', flexDirection: 'column', gap: 10 },
  label: { fontSize: 13, color: '#555', fontWeight: 600 },
  input: {
    padding: '9px 12px', borderRadius: 6,
    border: '1px solid #ddd', fontSize: 14, outline: 'none',
  },
};
