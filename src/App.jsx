import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { 
  Package, Store, Plus, Edit, Trash2, LogOut, MessageCircle, 
  Search, Lock, X, ChevronLeft, ChevronRight, Camera, 
  FileText, Calendar, User, BarChart3, TrendingUp, TrendingDown, Minus, Menu,
  ShieldCheck, Truck, Zap, MapPin, Filter, Download,
  Share2, ArrowUpDown, Award, Clock, Bell, Info, Archive, Eye, Wallet, GripVertical, ChevronUp, ChevronDown,
  Languages, Moon, Sun, Copy
} from 'lucide-react';

const firebaseConfig = { 
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

let app, auth, db;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} catch (error) {
  console.error("Firebase init failed:", error);
}

const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const safeAppId = String(appId).replace(/[^a-zA-Z0-9]/g, '-');

const uiOriginalTextNodes = new WeakMap();
const uiOriginalAttributes = new WeakMap();

const UI_TRANSLATIONS = {
  "Menu Utama": "Main Menu",
  "Katalog Sepatu": "Shoe Catalog",
  "Berita Stok & Update": "Stock News & Updates",
  "Sistem Pengelola": "Management System",
  "Area Khusus Admin": "Admin Area",
  "Berita & Update Stok": "Stock News & Updates",
  "Pusat Informasi Stok": "Stock Information Center",
  "Laman ini berisikan berita mengenai stok sepatu yang akan di-restock atau barang baru yang akan segera masuk. Pantau terus agar tidak kehabisan!": "This page contains news about shoes that will be restocked or new items that will arrive soon. Keep checking so you do not miss out!",
  "Belum Ada Berita Baru": "No New Updates Yet",
  "Saat ini belum ada jadwal restock atau barang baru. Pantau terus laman ini ya!": "There are no restock schedules or new items yet. Keep checking this page!",
  "Katalog Official": "Official Catalog",
  "Database Belum Terhubung!": "Database Not Connected Yet!",
  "Silakan masukkan konfigurasi Firebase asli (API Key) ke dalam kode agar data bisa tersimpan.": "Please enter the real Firebase configuration (API Key) in the code so data can be saved.",
  "Koleksi Original": "Original Collection",
  "Langkah Gaya & Percaya Diri": "Step Out in Style & Confidence",
  "Temukan sepatu kualitas terbaik untuk aktivitasmu hari ini.": "Find the best quality shoes for your activities today.",
  "Kualitas": "Quality",
  "Siap": "Ready to",
  "Kirim": "Ship",
  "Respon": "Response",
  "Paling Baru": "Newest",
  "Harga Terendah": "Lowest Price",
  "Harga Tertinggi": "Highest Price",
  "Ukuran Sepatu": "Shoe Size",
  "Rentang Harga (Rp)": "Price Range (Rp)",
  "Hapus Filter": "Clear Filter",
  "Pre-Order / Habis": "Pre-Order / Sold Out",
  "Tanya Restock": "Ask Restock",
  "Pesan WA": "Order via WA",
  "Sepatu tidak ditemukan.": "No shoes found.",
  "Melayani pengiriman ke seluruh Indonesia": "Shipping available across Indonesia",
  "Bagikan Produk": "Share Product",
  "Spesifikasi": "Specifications",
  "Pilih Ukuran (EU)": "Choose Size (EU)",
  "Warna": "Color",
  "Jenis": "Type",
  "Kategori": "Category",
  "Kondisi": "Condition",
  "Deskripsi Produk": "Product Description",
  "Tidak ada deskripsi tambahan untuk produk ini.": "There is no additional description for this product.",
  "Pilih Ukuran Dulu": "Choose a Size First",
  "Tanya Restock via WA": "Ask Restock via WA",
  "Pesan via WA": "Order via WA",
  "Kembali ke Katalog": "Back to Catalog",
  "Masukkan PIN untuk masuk ke sistem.": "Enter the PIN to access the system.",
  "Masuk": "Login",
  "PIN salah. Coba lagi.": "Wrong PIN. Try again.",
  "Dashboard Admin": "Admin Dashboard",
  "Stok": "Stock",
  "Total Stok:": "Total Stock:",
  "Berita": "News",
  "Buku Kas": "Cash Book",
  "Laporan": "Report",
  "Pengumuman Pelanggan": "Customer Announcement",
  "Status & Restock": "Status & Restock",
  "Belum ada berita dibuat.": "No news has been created yet.",
  "DIARSIPKAN": "ARCHIVED",
  "Ukuran": "Size",
  "Tampilkan": "Show",
  "Arsipkan": "Archive",
  "Edit": "Edit",
  "Hapus": "Delete",
  "Tambah Berita": "Add News",
  "Grafik Penjualan": "Sales Chart",
  "Unduh PDF Laporan": "Download PDF Report",
  "Total Pendapatan": "Total Revenue",
  "Catatan Admin": "Admin Notes",
  "Analisis Paling Laris (Periode Ini)": "Best-Selling Analysis (This Period)",
  "Top 3 Produk": "Top 3 Products",
  "Top Merek": "Top Brands",
  "Belum ada data": "No data yet",
  "Rincian Lanjutan": "Advanced Details",
  "Barang Terjual": "Items Sold",
  "Pcs": "Pcs",
  "Skala Performa:": "Performance Scale:",
  "Tambah Sepatu": "Add Shoe",
  "Laba Bersih (Net Profit)": "Net Profit",
  "Tertunda": "Pending",
  "Pendapatan": "Income",
  "Pengeluaran": "Expenses",
  "Belum ada penjualan.": "No sales yet.",
  "Pembeli": "Buyer",
  "Barang": "Item",
  "Catat Penjualan": "Record Sale",
  "Belum ada pengeluaran tercatat.": "No expenses recorded yet.",
  "Item / Keperluan": "Item / Need",
  "Catat Pengeluaran": "Record Expense",
  "Edit Sepatu": "Edit Shoe",
  "Foto Barang": "Item Photo",
  "Upload Foto": "Upload Photo",
  "Nama Sepatu": "Shoe Name",
  "Merek": "Brand",
  "Harga Jual (Rp)": "Selling Price (Rp)",
  "Baru": "New",
  "Bekas": "Used",
  "Pria": "Men",
  "Wanita": "Women",
  "Anak": "Kids",
  "Rincian Stok per Ukuran": "Stock Details by Size",
  "Tambah Ukuran": "Add Size",
  "Deskripsi Detail (Opsional)": "Detailed Description (Optional)",
  "Simpan Data Sepatu": "Save Shoe Data",
  "Tanggal Berita": "News Date",
  "Foto Barang (Opsional)": "Item Photo (Optional)",
  "Status Barang": "Item Status",
  "RESTOCK SEGERA!": "RESTOCK SOON!",
  "Pilih Barang / Sepatu": "Choose Item / Shoe",
  "-- Pilih Sepatu di Katalog --": "-- Choose a Shoe from Catalog --",
  "+ Input Barang Baru": "+ Enter New Item",
  "Nama Sepatu Baru": "New Shoe Name",
  "Merek (Opsional)": "Brand (Optional)",
  "Ukuran Tersedia": "Available Sizes",
  "Deskripsi (Opsional)": "Description (Optional)",
  "Simpan Berita Publik": "Save Public News",
  "Edit Catatan Penjualan": "Edit Sales Record",
  "Catat Penjualan Baru": "Record New Sale",
  "Tanggal": "Date",
  "Nama Pembeli": "Buyer Name",
  "Sepatu yang Dibeli": "Purchased Shoe",
  "-- Pilih Sepatu --": "-- Choose Shoe --",
  "Ukuran yang Terjual": "Sold Size",
  "-- Pilih Ukuran --": "-- Choose Size --",
  "Metode": "Method",
  "Tunai/Cash": "Cash",
  "Lunas": "Paid",
  "Belum Lunas": "Unpaid",
  "Catatan": "Notes",
  "Simpan Catatan": "Save Record",
  "Edit Pengeluaran": "Edit Expense",
  "Catat Pengeluaran Baru": "Record New Expense",
  "Tanggal Keluar": "Expense Date",
  "Restock Barang / Kulakan": "Item Restock / Wholesale",
  "Operasional (Ongkir, Packing, dll)": "Operations (Shipping, Packing, etc.)",
  "Iklan & Promosi": "Ads & Promotions",
  "Lain-lain": "Others",
  "Nominal Keluar (Rp)": "Expense Amount (Rp)",
  "Catatan Tambahan": "Additional Notes",
  "Simpan Pengeluaran": "Save Expense",
  "Yakin hapus?": "Are you sure?",
  "Data yang dihapus tidak bisa dikembalikan lagi.": "Deleted data cannot be restored.",
  "Batal": "Cancel",
  "Laporan Penjualan & Keuangan Toko SePaTung": "Sales & Finance Report Toko SePaTung",
  "Ringkasan Performa": "Performance Summary",
  "Total Pendapatan Lunas": "Total Paid Revenue",
  "Total Pengeluaran": "Total Expenses",
  "LABA BERSIH": "NET PROFIT",
  "Rincian Buku Kas Pendapatan": "Income Cash Book Details",
  "Rincian Buku Kas Pengeluaran": "Expense Cash Book Details",
  "No": "No",
  "Nominal": "Amount",
  "Min": "Sun",
  "Sen": "Mon",
  "Sel": "Tue",
  "Rab": "Wed",
  "Kam": "Thu",
  "Jum": "Fri",
  "Sab": "Sat",
  "Hari": "Day",
  "Minggu": "Week",
  "Bulan": "Month",
  "7 Hari": "7 Days",
  "4 Minggu": "4 Weeks",
  "6 Bulan": "6 Months",
  "Nama dan Harga wajib diisi!": "Name and price are required!",
  "Minimal satu ukuran & stok harus diisi!": "At least one size and stock entry is required!",
  "Database tidak tersedia!": "Database is not available!",
  "Gagal menyimpan ke server.": "Failed to save to server.",
  "Status, Pilihan Barang, dan Ukuran wajib diisi!": "Status, item choice, and size are required!",
  "Nama sepatu baru wajib diisi!": "New shoe name is required!",
  "Gagal menyimpan berita ke server.": "Failed to save news to server.",
  "Nama pembeli, Barang, dan Harga harus diisi!": "Buyer name, item, and price are required!",
  "Item dan Nominal wajib diisi!": "Item and amount are required!",
  "Cth: Hitam Putih": "Ex: Black White",
  "Cth: Air Max": "Ex: Air Max",
  "Cth: Nike": "Ex: Nike",
  "Cth: 42, 45 atau 43": "Ex: 42, 45 or 43",
  "Cth: Beli Stok Sepatu Nike, Beli Lakban...": "Ex: Buy Nike shoe stock, buy tape...",
  "Bahan nyaman, cocok untuk santai...": "Comfortable material, suitable for casual wear...",
  "Stok akan segera ditambahkan besok siang...": "Stock will be added tomorrow afternoon...",
  "Misal: 42": "Example: 42",
  "Cari model...": "Search model...",
  "Tarik untuk memindahkan": "Drag to move",
  "Size (Cth: 42)": "Size (Ex: 42)"
};

const DATE_WORD_TRANSLATIONS = {
  "Minggu": "Sunday",
  "Senin": "Monday",
  "Selasa": "Tuesday",
  "Rabu": "Wednesday",
  "Kamis": "Thursday",
  "Jumat": "Friday",
  "Sabtu": "Saturday",
  "Januari": "January",
  "Februari": "February",
  "Maret": "March",
  "Mei": "May",
  "Juni": "June",
  "Juli": "July",
  "Agustus": "August",
  "Oktober": "October",
  "Desember": "December"
};

const translateDateWords = (text) => {
  let result = text;
  Object.entries(DATE_WORD_TRANSLATIONS).forEach(([source, target]) => {
    result = result.replace(new RegExp(`\\b${source}\\b`, 'g'), target);
  });
  return result;
};

const translatePeriodWord = (period) => {
  const translated = { hari: 'day', minggu: 'week', bulan: 'month', Hari: 'Day', Minggu: 'Week', Bulan: 'Month' };
  return translated[period] || period;
};

const translateDynamicUiText = (text) => {
  const stockOption = text.replace(/\(Stok: ([^)]+)\)/g, '(Stock: $1)');
  if (stockOption !== text) return stockOption;

  const dynamicRules = [
    [/^Uk: (.+)$/i, (match) => `Size: ${match[1]}`],
    [/^Ukuran: (.+)$/i, (match) => `Size: ${match[1]}`],
    [/^Sisa: (.+)$/i, (match) => `Left: ${match[1]}`],
    [/^Sisa Stok: (.+)$/i, (match) => `Remaining Stock: ${match[1]}`],
    [/^Total Stok: (.+)$/i, (match) => `Total Stock: ${match[1]}`],
    [/^Total: (.+)$/i, (match) => `Total: ${match[1]}`],
    [/^Dicetak pada: (.+)$/i, (match) => `Printed on: ${translateDateWords(match[1])}`],
    [/^Laba Bersih \((.+)\)$/i, (match) => `Net Profit (${translateDateWords(match[1]).replace('Hari', 'Days').replace('Minggu', 'Weeks').replace('Bulan', 'Months')})`],
    [/^Rata-rata \/ (Hari|Minggu|Bulan)$/i, (match) => `Average / ${translatePeriodWord(match[1])}`],
    [/^(\d+) Info Terbuat$/i, (match) => `${match[1]} Info Created`],
    [/^(\d+) Brg$/i, (match) => `${match[1]} Items`],
    [/^M(\d+)$/i, (match) => `W${match[1]}`],
    [/^Mantap! Penjualan (hari|minggu|bulan) ini lebih tinggi (.+) dibandingkan (hari|minggu|bulan) lalu\.$/i, (match) => `Great! Sales this ${translatePeriodWord(match[1])} are ${match[2]} higher than last ${translatePeriodWord(match[3])}.`],
    [/^Penjualan (hari|minggu|bulan) ini menurun (.+) dibandingkan (hari|minggu|bulan) lalu\.$/i, (match) => `Sales this ${translatePeriodWord(match[1])} decreased by ${match[2]} compared with last ${translatePeriodWord(match[3])}.`],
    [/^Penjualan (hari|minggu|bulan) ini setara dengan (hari|minggu|bulan) lalu\.$/i, (match) => `Sales this ${translatePeriodWord(match[1])} are the same as last ${translatePeriodWord(match[2])}.`],
    [/^Titik penjualan tertinggi di grafik tercatat pada (.+) dengan pemasukan sebesar (.+)\. Coba ingat strategi promosi apa yang digunakan saat itu\.$/i, (match) => `The highest sales point on the chart was recorded on ${translateDateWords(match[1])} with revenue of ${match[2]}. Try to remember which promotion strategy was used then.`],
    [/^Performa puncak toko terjadi di (.+) yang menyumbang pendapatan sebesar (.+)\. Fokuskan upaya pemasaran pada jam\/hari tersebut\.$/i, (match) => `The store's peak performance happened on ${translateDateWords(match[1])}, contributing revenue of ${match[2]}. Focus marketing efforts around that time or day.`],
    [/^Puncak transaksi terekam pada (.+) dengan perolehan (.+)\. Momentum ini menunjukkan daya beli tertinggi pelanggan\.$/i, (match) => `The transaction peak was recorded on ${translateDateWords(match[1])} with ${match[2]} earned. This momentum shows customers' highest buying power.`],
    [/^Tingkat penjualan paling tinggi diraih pada (.+) senilai (.+)\. Analisis lebih lanjut dapat membantu memetakan strategi jualan ke depan\.$/i, (match) => `The highest sales level was reached on ${translateDateWords(match[1])}, worth ${match[2]}. Further analysis can help map future sales strategies.`]
  ];

  for (const [pattern, getTranslation] of dynamicRules) {
    const match = text.match(pattern);
    if (match) return getTranslation(match);
  }

  if (text === 'Belum ada data transaksi lunas yang memadai untuk dianalisis sistem pada periode ini.') {
    return 'There is not enough paid transaction data for the system to analyze in this period.';
  }

  const dateTranslated = translateDateWords(text);
  return dateTranslated !== text ? dateTranslated : text;
};

const translateUiText = (value, language, options = {}) => {
  const raw = String(value);
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'Toko SePaTung' || language !== 'en') return raw;
  if (options.attribute === 'placeholder' && trimmed === 'Min') return raw;

  const translated = UI_TRANSLATIONS[trimmed] || translateDynamicUiText(trimmed);
  return translated === trimmed ? raw : raw.replace(trimmed, translated);
};

const applyStaticTranslations = (language) => {
  if (typeof document === 'undefined') return;
  const skippedTags = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA']);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let currentNode = walker.nextNode();

  while (currentNode) {
    const parent = currentNode.parentElement;
    if (parent && !skippedTags.has(parent.tagName) && !parent.closest('[data-no-translate]')) textNodes.push(currentNode);
    currentNode = walker.nextNode();
  }

  textNodes.forEach((node) => {
    const current = node.nodeValue;
    let original;
    if (uiOriginalTextNodes.has(node)) {
      const stored = uiOriginalTextNodes.get(node);
      // Jika node sudah diubah oleh React (bukan oleh sistem terjemahan),
      // pakai nilai baru sebagai original agar tidak menimpa update React
      if (current !== stored.original && current !== stored.lastTranslated) {
        original = current;
      } else {
        original = stored.original;
      }
    } else {
      original = current;
    }
    const nextValue = translateUiText(original, language);
    uiOriginalTextNodes.set(node, { original, lastTranslated: nextValue });
    if (node.nodeValue !== nextValue) node.nodeValue = nextValue;
  });

  document.querySelectorAll('[placeholder], [title], [aria-label]').forEach((element) => {
    if (element.closest('[data-no-translate]')) return;
    const saved = uiOriginalAttributes.get(element) || {};
    ['placeholder', 'title', 'aria-label'].forEach((attribute) => {
      if (!element.hasAttribute(attribute)) return;
      if (!saved[attribute]) saved[attribute] = element.getAttribute(attribute);
      const nextValue = translateUiText(saved[attribute], language, { attribute });
      if (element.getAttribute(attribute) !== nextValue) element.setAttribute(attribute, nextValue);
    });
    uiOriginalAttributes.set(element, saved);
  });
};

// --- DATABASE PANDUAN UKURAN GLOBAL ---
const getSizeConversion = (euSize, brand, gender) => {
  const eu = parseFloat(euSize);
  if (isNaN(eu)) return null;

  const b = (brand || '').toLowerCase().trim();
  const g = (gender || 'Unisex').toLowerCase();
  const isWanita = g === 'wanita' || g === 'perempuan';

  let matchedBrand = '';
  if (b.includes('nike') || b.includes('jordan')) matchedBrand = 'nike';
  else if (b.includes('adidas') || b.includes('yeezy')) matchedBrand = 'adidas';
  else if (b.includes('puma')) matchedBrand = 'puma';
  else if (b.includes('vans')) matchedBrand = 'vans';
  else if (b.includes('converse')) matchedBrand = 'converse';
  else if (b.includes('new balance') || b.includes('nb')) matchedBrand = 'newbalance';
  else if (b.includes('under armour') || b.includes('ua')) matchedBrand = 'underarmour';
  else if (b.includes('reebok')) matchedBrand = 'reebok';
  else if (b.includes('asics') || b.includes('onitsuka')) matchedBrand = 'asics';
  else if (b.includes('mizuno')) matchedBrand = 'mizuno';
  else if (b.includes('skechers')) matchedBrand = 'skechers';
  else if (b.includes('fila')) matchedBrand = 'fila';
  else if (b.includes('salomon')) matchedBrand = 'salomon';
  else if (b.includes('hoka')) matchedBrand = 'hoka';
  else if (b.includes('timberland')) matchedBrand = 'timberland';
  else if (b.includes('dr. martens') || b.includes('dr martens') || b.includes('docmart')) matchedBrand = 'drmartens';
  else if (b.includes('prince')) matchedBrand = 'prince';

  if (!matchedBrand) return null;

  const sizeDB = {
    nike: {
      pria: { 36:{us:4,uk:3.5,cm:23}, 37:{us:5,uk:4.5,cm:23.5}, 38:{us:5.5,uk:4.5,cm:24}, 39:{us:6.5,uk:5.5,cm:24.5}, 40:{us:7,uk:6,cm:25}, 41:{us:8,uk:7,cm:26}, 42:{us:8.5,uk:7.5,cm:26.5}, 43:{us:9.5,uk:8.5,cm:27.5}, 44:{us:10,uk:9,cm:28}, 45:{us:11,uk:10,cm:29}, 46:{us:12,uk:11,cm:30} },
      wanita: { 35:{us:5,uk:2.5,cm:22}, 36:{us:5.5,uk:3,cm:22.5}, 37:{us:6.5,uk:4,cm:23.5}, 38:{us:7,uk:4.5,cm:24}, 39:{us:8,uk:5.5,cm:25}, 40:{us:8.5,uk:6,cm:25.5}, 41:{us:9.5,uk:7,cm:26.5}, 42:{us:10,uk:7.5,cm:27} }
    },
    adidas: {
      pria: { 36:{us:4,uk:3.5,cm:22}, 37:{us:5,uk:4.5,cm:23}, 38:{us:5.5,uk:5,cm:23.5}, 39:{us:6.5,uk:6,cm:24.5}, 40:{us:7,uk:6.5,cm:25}, 41:{us:8,uk:7.5,cm:26}, 42:{us:8.5,uk:8,cm:26.5}, 43:{us:9.5,uk:9,cm:27.5}, 44:{us:10,uk:9.5,cm:28}, 45:{us:11,uk:10.5,cm:29}, 46:{us:11.5,uk:11,cm:29.5} },
      wanita: { 36:{us:5,uk:3.5,cm:22}, 37:{us:6,uk:4.5,cm:23}, 38:{us:6.5,uk:5,cm:23.5}, 39:{us:7.5,uk:6,cm:24.5}, 40:{us:8,uk:6.5,cm:25}, 41:{us:9,uk:7.5,cm:26}, 42:{us:9.5,uk:8,cm:26.5} }
    },
    puma: {
      pria: { 36:{us:4.5,uk:3.5,cm:22.5}, 37:{us:5.5,uk:4.5,cm:23.5}, 38:{us:6,uk:5,cm:24}, 39:{us:7,uk:6,cm:25}, 40:{us:7.5,uk:6.5,cm:25.5}, 41:{us:8.5,uk:7.5,cm:26.5}, 42:{us:9,uk:8,cm:27}, 43:{us:10,uk:9,cm:28}, 44:{us:10.5,uk:9.5,cm:28.5}, 45:{us:11.5,uk:10.5,cm:29.5}, 46:{us:12,uk:11,cm:30} },
      wanita: { 36:{us:6,uk:3.5,cm:22.5}, 37:{us:6.5,uk:4,cm:23}, 38:{us:7.5,uk:5,cm:24}, 39:{us:8.5,uk:6,cm:25}, 40:{us:9,uk:6.5,cm:25.5}, 41:{us:10,uk:7.5,cm:26.5} }
    },
    vans: {
      pria: { 36:{us:4.5,uk:3.5,cm:22.5}, 37:{us:5.5,uk:4.5,cm:23.5}, 38:{us:6,uk:5,cm:24}, 39:{us:7,uk:6,cm:25}, 40:{us:7.5,uk:6.5,cm:25.5}, 41:{us:8.5,uk:7.5,cm:26.5}, 42:{us:9,uk:8,cm:27}, 43:{us:10,uk:9,cm:28}, 44:{us:10.5,uk:9.5,cm:28.5}, 45:{us:11.5,uk:10.5,cm:29.5}, 46:{us:12,uk:11,cm:30} },
      wanita: { 36:{us:6,uk:3.5,cm:22.5}, 37:{us:7,uk:4.5,cm:23.5}, 38:{us:7.5,uk:5,cm:24}, 39:{us:8.5,uk:6,cm:25}, 40:{us:9,uk:6.5,cm:25.5}, 41:{us:10,uk:7.5,cm:26.5} }
    },
    converse: { 
      pria: { 36:{us:4,uk:4,cm:22.5}, 37:{us:4.5,uk:4.5,cm:23.5}, 38:{us:5.5,uk:5.5,cm:24.5}, 39:{us:6,uk:6,cm:24.5}, 40:{us:7,uk:7,cm:25.5}, 41:{us:7.5,uk:7.5,cm:26}, 42:{us:8.5,uk:8.5,cm:27}, 43:{us:9.5,uk:9.5,cm:28}, 44:{us:10,uk:10,cm:28.5}, 45:{us:11,uk:11,cm:29.5}, 46:{us:12,uk:12,cm:30.5} },
      wanita: { 36:{us:6,uk:4,cm:22.5}, 37:{us:6.5,uk:4.5,cm:23.5}, 38:{us:7.5,uk:5.5,cm:24.5}, 39:{us:8,uk:6,cm:24.5}, 40:{us:9,uk:7,cm:25.5}, 41:{us:9.5,uk:7.5,cm:26} }
    },
    newbalance: {
      pria: { 36:{us:4,uk:3.5,cm:22}, 37:{us:4.5,uk:4,cm:22.5}, 38:{us:5.5,uk:5,cm:23.5}, 39:{us:6.5,uk:6,cm:24.5}, 40:{us:7,uk:6.5,cm:25}, 41:{us:8,uk:7.5,cm:26}, 42:{us:8.5,uk:8,cm:26.5}, 43:{us:9.5,uk:9,cm:27.5}, 44:{us:10,uk:9.5,cm:28}, 45:{us:11,uk:10.5,cm:29}, 46:{us:12,uk:11.5,cm:30} },
      wanita: { 36:{us:5.5,uk:3.5,cm:22.5}, 37:{us:6.5,uk:4.5,cm:23.5}, 38:{us:7.5,uk:5.5,cm:24.5}, 39:{us:8,uk:6,cm:25}, 40:{us:9,uk:7,cm:25.5}, 41:{us:10,uk:8,cm:26.5} }
    },
    underarmour: {
      pria: { 39:{us:6.5,uk:5.5,cm:24.5}, 40:{us:7,uk:6,cm:25}, 41:{us:8,uk:7,cm:26}, 42:{us:8.5,uk:7.5,cm:26.5}, 43:{us:9.5,uk:8.5,cm:27.5}, 44:{us:10,uk:9,cm:28}, 45:{us:11,uk:10,cm:29}, 46:{us:12,uk:11,cm:30} },
      wanita: { 36:{us:5.5,uk:3,cm:22.5}, 37:{us:6.5,uk:4,cm:23.5}, 38:{us:7,uk:4.5,cm:24}, 39:{us:8,uk:5.5,cm:25}, 40:{us:8.5,uk:6,cm:25.5}, 41:{us:9.5,uk:7,cm:26.5} }
    },
    prince: {
      pria: { 39:{us:6.5,uk:5.5,cm:24.5}, 40:{us:7.5,uk:6.5,cm:25.5}, 41:{us:8,uk:7,cm:26}, 42:{us:8.5,uk:7.5,cm:26.5}, 43:{us:9.5,uk:8.5,cm:27.5}, 44:{us:10,uk:9,cm:28}, 45:{us:11,uk:10,cm:29} },
      wanita: { 36:{us:5.5,uk:3.5,cm:22.5}, 37:{us:6.5,uk:4.5,cm:23.5}, 38:{us:7,uk:5,cm:24}, 39:{us:8,uk:6,cm:25}, 40:{us:8.5,uk:6.5,cm:25.5} }
    },
    reebok: {
      pria: { 38:{us:6,uk:5,cm:24}, 39:{us:7,uk:6,cm:25}, 40:{us:7.5,uk:6.5,cm:25.5}, 41:{us:8.5,uk:7.5,cm:26.5}, 42:{us:9,uk:8,cm:27}, 43:{us:10,uk:9,cm:28}, 44:{us:10.5,uk:9.5,cm:28.5}, 45:{us:11.5,uk:10.5,cm:29.5} },
      wanita: { 36:{us:5.5,uk:3,cm:22.5}, 37:{us:6.5,uk:4,cm:23.5}, 38:{us:7,uk:4.5,cm:24}, 39:{us:8,uk:5.5,cm:25}, 40:{us:8.5,uk:6,cm:25.5}, 41:{us:9.5,uk:7,cm:26.5} }
    },
    asics: {
      pria: { 39:{us:6,uk:5,cm:24.5}, 40:{us:7,uk:6,cm:25}, 41:{us:8,uk:7,cm:26}, 42:{us:8.5,uk:7.5,cm:26.5}, 43:{us:9.5,uk:8.5,cm:27.5}, 44:{us:10,uk:9,cm:28}, 45:{us:11,uk:10,cm:28.5}, 46:{us:11.5,uk:10.5,cm:29} },
      wanita: { 36:{us:5.5,uk:3.5,cm:22.5}, 37:{us:6,uk:4,cm:23}, 38:{us:7,uk:5,cm:24}, 39:{us:7.5,uk:5.5,cm:24.5}, 40:{us:8.5,uk:6.5,cm:25.5}, 41:{us:9,uk:7,cm:25.75} }
    },
    mizuno: {
      pria: { 39:{us:7,uk:6,cm:25}, 40:{us:7.5,uk:6.5,cm:25.5}, 41:{us:8.5,uk:7.5,cm:26.5}, 42:{us:9,uk:8,cm:27}, 43:{us:10,uk:9,cm:28}, 44:{us:10.5,uk:9.5,cm:28.5}, 45:{us:11.5,uk:10.5,cm:29.5} },
      wanita: { 36:{us:6,uk:3.5,cm:22.5}, 37:{us:6.5,uk:4,cm:23}, 38:{us:7.5,uk:5,cm:24}, 39:{us:8.5,uk:6,cm:25}, 40:{us:9,uk:6.5,cm:25.5} }
    },
    skechers: {
      pria: { 39:{us:6.5,uk:5.5,cm:24.5}, 40:{us:7.5,uk:6.5,cm:25.5}, 41:{us:8,uk:7,cm:26}, 42:{us:9,uk:8,cm:27}, 43:{us:9.5,uk:8.5,cm:27.5}, 44:{us:10.5,uk:9.5,cm:28.5}, 45:{us:11,uk:10,cm:29} },
      wanita: { 36:{us:6,uk:3,cm:23}, 37:{us:7,uk:4,cm:24}, 38:{us:8,uk:5,cm:25}, 39:{us:9,uk:6,cm:26}, 40:{us:10,uk:7,cm:27} }
    },
    fila: {
      pria: { 39:{us:6.5,uk:6,cm:24.5}, 40:{us:7.5,uk:7,cm:25.5}, 41:{us:8.5,uk:8,cm:26.5}, 42:{us:9,uk:8.5,cm:27}, 43:{us:10,uk:9.5,cm:28}, 44:{us:10.5,uk:10,cm:28.5}, 45:{us:11.5,uk:11,cm:29.5} },
      wanita: { 36:{us:5.5,uk:3.5,cm:22.5}, 37:{us:6.5,uk:4.5,cm:23.5}, 38:{us:7,uk:5,cm:24}, 39:{us:8,uk:6,cm:25}, 40:{us:8.5,uk:6.5,cm:25.5} }
    },
    salomon: {
      pria: { 39:{us:6.5,uk:6,cm:24.5}, 40:{us:7,uk:6.5,cm:25}, 41:{us:8,uk:7.5,cm:26}, 42:{us:8.5,uk:8,cm:26.5}, 43:{us:9.5,uk:9,cm:27.5}, 44:{us:10,uk:9.5,cm:28}, 45:{us:11,uk:10.5,cm:29} },
      wanita: { 36:{us:5.5,uk:4,cm:22}, 37:{us:6,uk:4.5,cm:22.5}, 38:{us:7,uk:5.5,cm:23.5}, 39:{us:7.5,uk:6,cm:24}, 40:{us:8.5,uk:7,cm:25} }
    },
    hoka: {
      pria: { 39:{us:6.5,uk:6,cm:24.5}, 40:{us:7,uk:6.5,cm:25}, 41:{us:8,uk:7.5,cm:26}, 42:{us:8.5,uk:8,cm:26.5}, 43:{us:9.5,uk:9,cm:27.5}, 44:{us:10,uk:9.5,cm:28}, 45:{us:11,uk:10.5,cm:29} },
      wanita: { 36:{us:5.5,uk:4,cm:22}, 37:{us:6,uk:4.5,cm:22.5}, 38:{us:7,uk:5.5,cm:23.5}, 39:{us:7.5,uk:6,cm:24}, 40:{us:8.5,uk:7,cm:25} }
    },
    timberland: {
      pria: { 39:{us:6.5,uk:6,cm:24.5}, 40:{us:7,uk:6.5,cm:25}, 41:{us:8,uk:7.5,cm:26}, 42:{us:8.5,uk:8,cm:26.5}, 43:{us:9,uk:8.5,cm:27}, 44:{us:10,uk:9.5,cm:28}, 45:{us:11,uk:10.5,cm:29} },
      wanita: { 36:{us:5.5,uk:3.5,cm:22.5}, 37:{us:6,uk:4,cm:23}, 38:{us:7,uk:5,cm:24}, 39:{us:8,uk:6,cm:25}, 40:{us:9,uk:7,cm:26} }
    },
    drmartens: {
      pria: { 39:{us:7,uk:6,cm:24.5}, 41:{us:8,uk:7,cm:25.5}, 42:{us:9,uk:8,cm:26.5}, 43:{us:10,uk:9,cm:27.5}, 45:{us:11,uk:10,cm:28.5}, 46:{us:12,uk:11,cm:29.5} },
      wanita: { 36:{us:5,uk:3,cm:22}, 37:{us:6,uk:4,cm:23}, 38:{us:7,uk:5,cm:24}, 39:{us:8,uk:6,cm:24.5}, 41:{us:9,uk:7,cm:25.5}, 42:{us:10,uk:8,cm:26.5} }
    }
  };

  const targetGender = isWanita ? 'wanita' : 'pria';
  const brandSizes = sizeDB[matchedBrand]?.[targetGender];
  
  const euFloor = Math.floor(eu);
  
  if (brandSizes && brandSizes[eu]) {
     return brandSizes[eu];
  } else if (brandSizes && brandSizes[euFloor]) {
     return brandSizes[euFloor];
  }

  return null;
};

// --- FUNGSI PARSING UKURAN ---
const parseSizes = (sizeStr) => {
  if (!sizeStr) return [];
  const str = String(sizeStr).trim();
  if (str.includes(',')) return str.split(',').map(s => s.trim()).filter(s => s !== '');
  const rangeMatch = str.match(/^(\d+)\s*-\s*(\d+)$/);
  if (rangeMatch) {
    const min = parseInt(rangeMatch[1]);
    const max = parseInt(rangeMatch[2]);
    const sizes = [];
    if (!isNaN(min) && !isNaN(max) && min <= max) {
      for (let i = min; i <= max; i++) sizes.push(String(i));
      return sizes;
    }
  }
  return [str];
};

// --- KOMPONEN KALENDER MODERN ---
const ModernDatePicker = ({ selectedDate, onDateChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(new Date(selectedDate || Date.now()));

  const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handlePrevMonth = (e) => { 
    e.preventDefault(); e.stopPropagation(); 
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1)); 
  };
  const handleNextMonth = (e) => { 
    e.preventDefault(); e.stopPropagation(); 
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1)); 
  };

  const handleSelectDate = (e, day) => {
    e.preventDefault(); e.stopPropagation();
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    const yyyy = newDate.getFullYear();
    const mm = String(newDate.getMonth() + 1).padStart(2, '0');
    const dd = String(newDate.getDate()).padStart(2, '0');
    onDateChange(`${yyyy}-${mm}-${dd}`);
    setIsOpen(false);
  };

  const renderCalendar = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="w-8 h-8"></div>);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      const isSelected = selectedDate === `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const isToday = new Date().toDateString() === new Date(year, month, i).toDateString();
      days.push(
        <button
          key={i}
          onClick={(e) => handleSelectDate(e, i)}
          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all
            ${isSelected ? 'bg-blue-600 text-white font-bold shadow-md' 
            : isToday ? 'bg-blue-50 text-blue-600 font-bold border border-blue-200' 
            : 'text-slate-600 hover:bg-slate-100'}`}
        >
          {i}
        </button>
      );
    }
    return days;
  };

  return (
    <div className="relative">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 flex justify-between items-center cursor-pointer"
      >
        <span className="text-slate-700 text-sm font-medium">
          {selectedDate ? new Date(selectedDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Pilih Tanggal'}
        </span>
        <Calendar size={18} className="text-blue-500" />
      </div>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-[70]" onClick={() => setIsOpen(false)}></div>
          <div className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 w-72 z-[71] animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <button onClick={handlePrevMonth} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600"><ChevronLeft size={18}/></button>
              <span className="font-bold text-blue-950 text-sm">{monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}</span>
              <button onClick={handleNextMonth} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600"><ChevronRight size={18}/></button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {daysOfWeek.map(day => <span key={day} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{day}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-1 place-items-center">
              {renderCalendar()}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default function App() {
  const [shoes, setShoes] = useState([]);
  const [salesLogs, setSalesLogs] = useState([]);
  const [expenses, setExpenses] = useState([]); 
  const [news, setNews] = useState([]);
  
  const [user, setUser] = useState(null);
  const [firebaseError, setFirebaseError] = useState(false);
  
  const [view, setView] = useState(() => localStorage.getItem('appView') || 'customer'); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => localStorage.getItem('isAdminLoggedIn') === 'true');
  const [language, setLanguage] = useState(() => localStorage.getItem('siteLanguage') || 'id');
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('siteDarkMode') === 'true');

  useEffect(() => { localStorage.setItem('appView', view); }, [view]);
  useEffect(() => { localStorage.setItem('isAdminLoggedIn', isAdminLoggedIn); }, [isAdminLoggedIn]);
  useEffect(() => { localStorage.setItem('siteDarkMode', String(isDarkMode)); }, [isDarkMode]);

  useEffect(() => {
  document.title = 'Toko SePaTung';
  const link = document.querySelector("link[rel~='icon']") || document.createElement('link');
  link.type = 'image/png';
  link.rel = 'icon';
  link.href = '/sepatung.png';
  document.head.appendChild(link);
  }, []);

  useEffect(() => {
    localStorage.setItem('siteLanguage', language);
    document.documentElement.lang = language === 'en' ? 'en' : 'id';

    let frameId = null;
    const runTranslation = () => {
      frameId = null;
      applyStaticTranslations(language);
    };
    const scheduleTranslation = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(runTranslation);
    };

    applyStaticTranslations(language);
    const observer = new MutationObserver(scheduleTranslation);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });

    return () => {
      observer.disconnect();
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [language]);

  useEffect(() => {
    if (!auth) {
      setFirebaseError(true);
      return;
    }
    const initAuth = async () => {
      try {
        if (firebaseConfig.apiKey === "GANTI_DENGAN_API_KEY_MILIKMU_NANTI" || firebaseConfig.apiKey === "dummy") {
          setFirebaseError(true);
          return; 
        }
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) { 
        console.error("Auth error:", err); 
        setFirebaseError(true); 
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || firebaseError || !db) return;
    
    const shoesRef = collection(db, 'artifacts', safeAppId, 'public', 'data', 'shoes');
    const logsRef = collection(db, 'artifacts', safeAppId, 'public', 'data', 'logs');
    const newsRef = collection(db, 'artifacts', safeAppId, 'public', 'data', 'news'); 
    const expensesRef = collection(db, 'artifacts', safeAppId, 'public', 'data', 'expenses'); 

    const unsubShoes = onSnapshot(shoesRef, (snap) => {
      const data = snap.docs.map(d => ({ ...d.data(), id: d.id }));
      setShoes(data);
    }, (error) => console.error("Error fetching shoes:", error));

    const unsubLogs = onSnapshot(logsRef, (snap) => {
      const data = snap.docs.map(d => ({ ...d.data(), id: d.id }));
      data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setSalesLogs(data);
    }, (error) => console.error("Error fetching logs:", error));

    const unsubNews = onSnapshot(newsRef, (snap) => {
      const data = snap.docs.map(d => ({ ...d.data(), id: d.id }));
      data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setNews(data);
    }, (error) => console.error("Error fetching news:", error));

    const unsubExpenses = onSnapshot(expensesRef, (snap) => {
      const data = snap.docs.map(d => ({ ...d.data(), id: d.id }));
      data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setExpenses(data);
    }, (error) => console.error("Error fetching expenses:", error));

    return () => { unsubShoes(); unsubLogs(); unsubNews(); unsubExpenses(); };
  }, [user, firebaseError]);

  const formatRupiah = (number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
  const showAlert = (message) => window.alert(translateUiText(message, language));
  
  const formatRupiahSingkat = (number) => {
    const isNegative = number < 0;
    const absNum = Math.abs(number);
    let formatted = '';
    
    if (absNum >= 1000000) formatted = `Rp ${(absNum / 1000000).toFixed(1)}Jt`;
    else if (absNum >= 1000) formatted = `Rp ${(absNum / 1000).toFixed(1)}rb`;
    else formatted = `Rp ${absNum.toFixed(0)}`;
    
    return isNegative ? `-${formatted}` : formatted;
  };

  const ImageSlider = ({ images, altText }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    if (!images || images.length === 0) {
      return (
        <div className="w-full h-full bg-blue-50 flex items-center justify-center text-blue-300">
          <Camera size={40} />
        </div>
      );
    }

    const prevImage = (e) => {
      e.stopPropagation();
      setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    return (
      <div className="relative w-full h-full group">
        <img 
          src={images[currentIndex]} 
          alt={`${altText} - foto ${currentIndex + 1}`} 
          className="w-full h-full object-cover transition-opacity duration-300"
        />
        
        {images.length > 1 && (
          <>
            <button 
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 p-1.5 rounded-full text-blue-900 shadow-sm opacity-80 hover:opacity-100 z-10"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex((prev) => (prev + 1) % images.length);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 p-1.5 rounded-full text-blue-900 shadow-sm opacity-80 hover:opacity-100 z-10"
            >
              <ChevronRight size={20} />
            </button>
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 z-10">
              {images.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`w-2 h-2 rounded-full ${idx === currentIndex ? 'bg-blue-600' : 'bg-white/70'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  const ThemeLanguageControls = () => (
    <div className="fixed bottom-4 left-4 z-[55] flex gap-2 print:hidden" data-no-translate="true">
      <button
        type="button"
        onClick={() => setLanguage(language === 'en' ? 'id' : 'en')}
        className="flex items-center gap-2 rounded-full border border-blue-100 bg-white/95 px-3 py-2 text-xs font-extrabold text-blue-900 shadow-lg shadow-slate-200/60 backdrop-blur-md transition-all hover:bg-blue-50"
        title={language === 'en' ? 'Switch to Indonesian' : 'Ubah ke bahasa Inggris'}
        aria-label={language === 'en' ? 'Switch to Indonesian' : 'Ubah ke bahasa Inggris'}
      >
        <Languages size={16} />
        <span>{language === 'en' ? 'ID' : 'EN'}</span>
      </button>
      <button
        type="button"
        onClick={() => setIsDarkMode(!isDarkMode)}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-white/95 text-blue-900 shadow-lg shadow-slate-200/60 backdrop-blur-md transition-all hover:bg-blue-50"
        title={language === 'en' ? (isDarkMode ? 'Light mode' : 'Dark mode') : (isDarkMode ? 'Mode terang' : 'Mode gelap')}
        aria-label={language === 'en' ? (isDarkMode ? 'Light mode' : 'Dark mode') : (isDarkMode ? 'Mode terang' : 'Mode gelap')}
      >
        {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </div>
  );

  const Sidebar = () => (
    <>
      <div className={`fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-40 transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)} />
      <div className={`fixed top-0 right-0 h-full w-64 bg-white z-50 shadow-2xl transform transition-transform duration-300 flex flex-col ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-5 flex justify-between items-center border-b border-slate-100">
          <h2 className="font-bold text-blue-900">Menu Utama</h2>
          <button onClick={() => setIsSidebarOpen(false)} className="p-2 bg-slate-50 text-slate-500 rounded-full hover:bg-slate-200 transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-4 flex flex-col gap-2 flex-1 mt-2">
          <button onClick={() => { setView('customer'); setIsSidebarOpen(false); }} className={`flex items-center gap-3 p-3.5 rounded-xl font-bold transition-all ${view === 'customer' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
            <Store size={20} /> Katalog Sepatu
          </button>
          
          <button onClick={() => { setView('news'); setIsSidebarOpen(false); }} className={`flex items-start gap-3 p-3.5 rounded-xl font-bold transition-all text-left ${view === 'news' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
            <Bell size={20} className="shrink-0 mt-0.5" /> <span className="flex-1">Berita Stok & Update</span>
          </button>
        </div>
        <div className="p-5 border-t border-slate-100 bg-slate-50/50">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 pl-2">Sistem Pengelola</p>
          <button onClick={() => { setView('admin'); setIsSidebarOpen(false); }} className={`flex items-center gap-3 p-3.5 w-full rounded-xl font-bold transition-all ${view === 'admin' ? 'bg-blue-900 text-white shadow-md shadow-blue-200' : 'bg-white border border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600 shadow-sm'}`}>
            <Lock size={18} /> Area Khusus Admin
          </button>
        </div>
      </div>
    </>
  );

  const CustomerNewsView = () => {
    const renderNewsSizeInfo = (item) => {
      if (!item.size || !item.brand) return null;
      const sizes = parseSizes(item.size);
      if (sizes.length === 0) return null;

      const chartsToRender = sizes.map((sz, idx) => {
        const chart = getSizeConversion(sz, item.brand, 'Unisex');
        if (!chart) return null;
        return (
          <div key={idx} className="mt-2 bg-blue-50/50 p-2.5 rounded-lg border border-blue-100 flex items-center justify-between">
             <span className="text-[10px] text-blue-800 font-semibold">Size {sz} Chart</span>
             <span className="text-[10px] font-bold text-blue-900">US {chart.us} • UK {chart.uk} • {chart.cm} CM</span>
          </div>
        );
      }).filter(Boolean);

      if (chartsToRender.length === 0) return null;

      return (
        <div className="flex flex-col gap-1">
          {chartsToRender}
        </div>
      );
    };

    const activeNews = news.filter(n => !n.isArchived);

    return (
      <div className="pb-12 pt-4 px-4 max-w-md mx-auto relative print:hidden animate-in fade-in">
        <div className="flex justify-between items-center mb-6 bg-white/80 backdrop-blur-md p-4 rounded-3xl shadow-sm border border-blue-50 sticky top-4 z-30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-inner">
              <Store size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-blue-950 leading-tight">Toko SePaTung</h1>
              <p className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">Berita & Update Stok</p>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2.5 text-blue-900 bg-blue-50/80 rounded-xl hover:bg-blue-100 transition-colors">
            <Menu size={24} />
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-100 p-5 rounded-3xl mb-6 shadow-sm flex gap-4 items-start">
          <div className="p-2 bg-blue-600 text-white rounded-xl shrink-0 shadow-sm">
            <Info size={20} />
          </div>
          <div>
            <h3 className="font-bold text-blue-950 mb-1">Pusat Informasi Stok</h3>
            <p className="text-xs text-blue-800 leading-relaxed">Laman ini berisikan berita mengenai stok sepatu yang akan di-restock atau barang baru yang akan segera masuk. Pantau terus agar tidak kehabisan!</p>
          </div>
        </div>

        <div className="space-y-6">
          {activeNews.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 shadow-sm">
              <Bell size={48} className="mx-auto mb-4 text-slate-300" />
              <h3 className="font-bold text-slate-800 mb-1">Belum Ada Berita Baru</h3>
              <p className="text-sm text-slate-500 px-6">Saat ini belum ada jadwal restock atau barang baru. Pantau terus laman ini ya!</p>
            </div>
          ) : (
            activeNews.map(item => (
              <div key={item.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                {item.images && item.images.length > 0 && (
                  <div className="h-64 bg-slate-50 relative">
                    <ImageSlider images={item.images} altText={item.shoeName} />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-600 mb-3">
                    <Calendar size={14} />
                    <span>{new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-sm font-bold text-blue-600 tracking-wider uppercase mb-1">{item.statusType}</p>
                    <h3 className="font-extrabold text-blue-950 text-2xl leading-tight">
                      {item.brand ? `${item.brand} ${item.shoeName}` : item.shoeName}
                    </h3>
                  </div>
                  
                  <div className="mb-3">
                     <span className="text-sm font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">{language === 'en' ? 'Size' : 'Ukuran'}: {item.size}</span>
                     {renderNewsSizeInfo(item)}
                  </div>
                  
                  {item.description && item.description.trim() !== '' && (
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap mt-3 pt-3 border-t border-slate-100">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-12 text-center border-t border-slate-200 pt-6">
          <h3 className="font-extrabold text-blue-950 mb-1">Toko SePaTung</h3>
          <p className="text-[10px] text-slate-400">&copy; {new Date().getFullYear()} Azaia.</p>
        </div>
      </div>
    );
  };

  const CustomerView = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedBrand, setSelectedBrand] = useState('Semua');
    const [showFilters, setShowFilters] = useState(false);
    const [filterSize, setFilterSize] = useState('');
    const [filterMinPrice, setFilterMinPrice] = useState('');
    const [filterMaxPrice, setFilterMaxPrice] = useState('');
    const [sortBy, setSortBy] = useState('default');
    
    const [selectedShoe, setSelectedShoe] = useState(null);
    const [selectedSizeForOrder, setSelectedSizeForOrder] = useState('');
    const [shareCopied, setShareCopied] = useState(false);

    const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER; 

    const handlePesan = (shoe, specificSize = null) => {
      const finalSize = specificSize || shoe.size;
      const colorText = shoe.color ? `\nWarna: ${shoe.color}` : '';
      let message = "";
      
      if (shoe.stock === 0) {
        message = language === 'en'
          ? `Hello, I saw this shoe in the store catalog:\n\n*${shoe.name}*${colorText ? colorText.replace('Warna:', 'Color:') : ''}\nSize: ${finalSize}\n\nIt is currently out of stock. Is there any restock information soon, or can I place a Pre-Order?`
          : `Halo, saya melihat di katalog toko bahwa sepatu:\n\n*${shoe.name}*${colorText}\nUkuran: ${finalSize}\n\nSedang habis stoknya. Apakah ada info restock dalam waktu dekat atau bisakah saya melakukan Pre-Order?`;
      } else {
        message = language === 'en'
          ? `Hello, I saw the online catalog. I would like to ask about stock availability for:\n\n*${shoe.name}*${colorText ? colorText.replace('Warna:', 'Color:') : ''}\nSize: ${finalSize}\nPrice: ${formatRupiah(shoe.price)}\n\nIs it still available?`
          : `Halo, saya melihat katalog online. Saya ingin bertanya ketersediaan stok untuk:\n\n*${shoe.name}*${colorText}\nUkuran: ${finalSize}\nHarga: ${formatRupiah(shoe.price)}\n\nApakah stoknya masih ada?`;
      }
      
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank');
    };

    const handleShare = async (shoe) => {
      const shareText = language === 'en'
        ? `Check out this cool shoe: ${shoe.name} from ${shoe.brand}! The price is only ${formatRupiah(shoe.price)} at Toko SePaTung.`
        : `Cek sepatu keren ini: ${shoe.name} dari ${shoe.brand}! Harganya cuma ${formatRupiah(shoe.price)} di Toko SePaTung.`;
      const url = window.location.href;
      
      if (navigator.share) {
        try {
          await navigator.share({
            title: shoe.name,
            text: shareText,
            url: url
          });
        } catch (error) {
          console.error("Share failed", error);
        }
      } else {
        navigator.clipboard.writeText(`${shareText} ${url}`);
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2000);
      }
    };

    const allBrands = ['Semua', ...new Set(shoes.map(s => s.brand).filter(b => b))];

    let filteredShoes = shoes.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchBrand = selectedBrand === 'Semua' || s.brand === selectedBrand;
      const price = Number(s.price);
      const minP = filterMinPrice ? Number(filterMinPrice) : 0;
      const maxP = filterMaxPrice ? Number(filterMaxPrice) : Infinity;
      const matchPrice = price >= minP && price <= maxP;

      const checkSizeMatch = (shoeSizeStr, searchSize) => {
        if (!searchSize) return true;
        if (typeof shoeSizeStr !== 'string') return false; 
        const q = searchSize.trim();
        const sSize = shoeSizeStr.toLowerCase();
        if (sSize.includes(q.toLowerCase())) return true;
        const rangeMatch = sSize.match(/(\d+)\s*-\s*(\d+)/);
        if (rangeMatch) {
          const minSize = parseInt(rangeMatch[1]);
          const maxSize = parseInt(rangeMatch[2]);
          const targetSize = parseInt(q);
          if (!isNaN(targetSize) && targetSize >= minSize && targetSize <= maxSize) return true;
        }
        return false;
      };
      
      const matchSize = checkSizeMatch(s.size, filterSize);
      return matchSearch && matchBrand && matchPrice && matchSize;
    });

    if (sortBy === 'price-asc') {
      filteredShoes.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      filteredShoes.sort((a, b) => b.price - a.price);
    }

    useEffect(() => {
      if (selectedShoe) {
        document.body.style.overflow = 'hidden';
        const availableSizes = parseSizes(selectedShoe.size);
        if (availableSizes.length === 1) setSelectedSizeForOrder(availableSizes[0]);
        else setSelectedSizeForOrder('');
      } else {
        document.body.style.overflow = 'unset';
        setSelectedSizeForOrder('');
      }
      return () => { document.body.style.overflow = 'unset'; }
    }, [selectedShoe]);

    const renderSizeInfo = () => {
      if (!selectedSizeForOrder) return null;
      const chart = getSizeConversion(selectedSizeForOrder, selectedShoe.brand, selectedShoe.gender);
      if (!chart) return null;

      return (
        <div className="mt-3 bg-blue-50/50 p-3 rounded-xl border border-blue-100 flex items-center justify-between animate-in fade-in zoom-in-95 duration-200">
           <span className="text-xs text-blue-800 font-semibold flex items-center gap-1">
             Size Chart <span className="uppercase opacity-70">({selectedShoe.brand || 'Standar'})</span>
           </span>
           <span className="text-xs font-bold text-blue-900 tracking-wide">
             US {chart.us} • UK {chart.uk} • {chart.cm} CM
           </span>
        </div>
      );
    };

    return (
      <div className="pb-12 pt-4 px-4 max-w-md mx-auto relative print:hidden animate-in fade-in">
        <div className="flex justify-between items-center mb-6 bg-white/80 backdrop-blur-md p-4 rounded-3xl shadow-sm border border-blue-50 sticky top-4 z-30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-inner">
              <Store size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-blue-950 leading-tight">Toko SePaTung</h1>
              <p className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">Katalog Official</p>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2.5 text-blue-900 bg-blue-50/80 rounded-xl hover:bg-blue-100 transition-colors">
            <Menu size={24} />
          </button>
        </div>

        {firebaseError && (
          <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-6 text-sm border border-red-100">
            <strong>Database Belum Terhubung!</strong><br/>
            Silakan masukkan konfigurasi Firebase asli (API Key) ke dalam kode agar data bisa tersimpan.
          </div>
        )}

        <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-3xl p-6 mb-4 text-white shadow-md relative overflow-hidden">
          <Store size={120} className="absolute -right-6 -bottom-6 text-white opacity-10" />
          <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase backdrop-blur-sm border border-white/20">Koleksi Original</span>
          <h2 className="text-2xl font-extrabold mt-4 mb-2 leading-tight">Langkah Gaya & Percaya Diri</h2>
          <p className="text-sm text-blue-100">Temukan sepatu kualitas terbaik untuk aktivitasmu hari ini.</p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white py-3 px-2 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-blue-50">
            <ShieldCheck size={22} className="text-blue-500 mb-1.5" />
            <span className="text-[10px] font-bold text-blue-900 leading-tight">100%<br/>Kualitas</span>
          </div>
          <div className="bg-white py-3 px-2 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-blue-50">
            <Truck size={22} className="text-blue-500 mb-1.5" />
            <span className="text-[10px] font-bold text-blue-900 leading-tight">Siap<br/>Kirim</span>
          </div>
          <div className="bg-white py-3 px-2 rounded-2xl flex flex-col items-center justify-center text-center shadow-sm border border-blue-50">
            <Zap size={22} className="text-blue-500 mb-1.5" />
            <span className="text-[10px] font-bold text-blue-900 leading-tight">Fast<br/>Respon</span>
          </div>
        </div>

        <div className="relative mb-4 flex flex-col gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search size={18} className="text-blue-300" />
            </div>
            <input
              type="text"
              placeholder="Cari model..."
              className="block w-full pl-11 pr-4 py-3.5 border border-blue-100 rounded-2xl shadow-sm leading-5 bg-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2 w-full">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <ArrowUpDown size={16} className="text-slate-400" />
              </div>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full pl-9 pr-3 py-3.5 border border-slate-200 rounded-2xl bg-white text-sm font-semibold text-slate-700 focus:outline-none shadow-sm appearance-none"
              >
                <option value="default">Paling Baru</option>
                <option value="price-asc">Harga Terendah</option>
                <option value="price-desc">Harga Tertinggi</option>
              </select>
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 rounded-2xl shadow-sm border transition-all flex items-center justify-center ${showFilters ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-blue-100 text-blue-500 hover:bg-blue-50'}`}
            >
              <Filter size={20} />
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-blue-100 mb-6 animate-in slide-in-from-top-2">
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Ukuran Sepatu</label>
              <input type="text" placeholder="Misal: 42" value={filterSize} onChange={(e) => setFilterSize(e.target.value)} className="w-full p-2.5 border border-blue-50 rounded-xl bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
            </div>
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Rentang Harga (Rp)</label>
              <div className="flex items-center gap-2">
                <input type="number" placeholder="Min" value={filterMinPrice} onChange={(e) => setFilterMinPrice(e.target.value)} className="w-full p-2.5 border border-blue-50 rounded-xl bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
                <span className="text-slate-300 font-bold">-</span>
                <input type="number" placeholder="Max" value={filterMaxPrice} onChange={(e) => setFilterMaxPrice(e.target.value)} className="w-full p-2.5 border border-blue-50 rounded-xl bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
              </div>
            </div>
            {(filterSize || filterMinPrice || filterMaxPrice) && (
              <button onClick={() => { setFilterSize(''); setFilterMinPrice(''); setFilterMaxPrice(''); }} className="w-full text-xs font-bold text-red-500 py-2 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                Hapus Filter
              </button>
            )}
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto hide-scrollbar mb-6 pb-2">
          {allBrands.map(brand => (
            <button 
              key={brand}
              onClick={() => setSelectedBrand(brand)}
              className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all shadow-sm ${selectedBrand === brand ? 'bg-blue-900 text-white' : 'bg-white text-blue-600 border border-blue-100 hover:bg-blue-50'}`}
            >
              {brand}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6">
          {filteredShoes.map(shoe => (
            <div key={shoe.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-blue-50 cursor-pointer transition-transform hover:scale-[1.02]" onClick={() => setSelectedShoe(shoe)}>
              <div className="h-64 bg-slate-100 relative">
                <ImageSlider images={shoe.images} altText={shoe.name} />
                {shoe.stock === 0 && (
                  <div className="absolute inset-0 bg-white/60 flex items-center justify-center backdrop-blur-[2px] z-20 pointer-events-none">
                    <span className="bg-slate-800 text-white px-5 py-2.5 rounded-full font-bold text-sm tracking-widest shadow-lg uppercase">Pre-Order / Habis</span>
                  </div>
                )}
              </div>
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-blue-950 text-xl leading-tight">{shoe.name}</h3>
                    <p className="text-sm text-blue-500 mt-1">{shoe.brand} • {language === 'en' ? 'Size' : 'Ukuran'} {shoe.size}</p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${shoe.stock > 0 ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                    Sisa: {shoe.stock}
                  </span>
                </div>
                {shoe.description && (
                  <p className="text-xs text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                    {shoe.description}
                  </p>
                )}
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xl font-extrabold text-blue-900">{formatRupiah(shoe.price)}</span>
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      const sizes = parseSizes(shoe.size);
                      if (sizes.length > 1) {
                        setSelectedShoe(shoe); 
                      } else {
                        handlePesan(shoe, sizes[0]); 
                      }
                    }}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md ${
                      shoe.stock === 0 
                      ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-orange-200' 
                      : 'bg-green-500 text-white hover:bg-green-600 shadow-green-200'
                    }`}
                  >
                    {shoe.stock === 0 ? <Clock size={16} /> : <MessageCircle size={16} />}
                    {shoe.stock === 0 ? 'Tanya Restock' : 'Pesan WA'}
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredShoes.length === 0 && !firebaseError && (
            <div className="text-center py-10 bg-white rounded-3xl border border-blue-50 border-dashed">
              <Package size={48} className="mx-auto mb-3 text-slate-300" />
              <p className="text-slate-500 font-medium">Sepatu tidak ditemukan.</p>
            </div>
          )}
        </div>

        <div className="mt-12 text-center border-t border-slate-200 pt-6">
          <h3 className="font-extrabold text-blue-950 mb-1">Toko SePaTung</h3>
          <div className="flex justify-center items-center gap-1 text-slate-400 text-xs mb-4">
            <MapPin size={12} />
            <span>Melayani pengiriman ke seluruh Indonesia</span>
          </div>
          <p className="text-[10px] text-slate-400">&copy; {new Date().getFullYear()} Azaia.</p>
        </div>

        {selectedShoe && (
          <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedShoe(null)}></div>
            <div className="bg-white w-full sm:max-w-md rounded-t-[2rem] sm:rounded-3xl h-[85vh] sm:h-auto max-h-[90vh] flex flex-col relative z-10 animate-in slide-in-from-bottom-8 duration-300">
              
              <div className="absolute top-4 right-4 z-20 flex gap-2">
                <button 
                  onClick={() => handleShare(selectedShoe)} 
                  className={`p-2 backdrop-blur-md rounded-full transition-colors ${shareCopied ? 'bg-green-500 text-white' : 'bg-black/30 text-white hover:bg-black/50'}`}
                  title="Bagikan Produk"
                >
                  <Share2 size={20} />
                </button>
                <button onClick={() => setSelectedShoe(null)} className="p-2 bg-black/30 backdrop-blur-md text-white rounded-full hover:bg-black/50 transition-colors">
                  <X size={20} />
                </button>
              </div>

              {/* FOTO 1:1 SQUARE */}
              <div className="w-full aspect-square shrink-0 bg-slate-100 rounded-t-[2rem] sm:rounded-t-3xl relative overflow-hidden">
                <ImageSlider images={selectedShoe.images} altText={selectedShoe.name} />
              </div>

              <div className="p-6 overflow-y-auto flex-1 hide-scrollbar pb-24">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h2 className="text-2xl font-extrabold text-blue-950 leading-tight mb-1">{selectedShoe.name}</h2>
                    <span className="inline-block bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-lg border border-blue-100">
                      {selectedShoe.brand}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-extrabold text-green-600">{formatRupiah(selectedShoe.price)}</p>
                    <p className={`text-xs font-bold mt-1 ${selectedShoe.stock > 0 ? 'text-blue-500' : 'text-orange-500'}`}>
                      Sisa Stok: {selectedShoe.stock}
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <Package size={18} className="text-blue-500" /> Spesifikasi
                  </h3>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-4">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Pilih Ukuran (EU)</p>
                      <div className="flex flex-wrap gap-2">
                        {parseSizes(selectedShoe.size).map((sz, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedSizeForOrder(sz)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border shadow-sm ${
                              selectedSizeForOrder === sz 
                              ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-200' 
                              : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                      {renderSizeInfo()}
                    </div>
                    
                    <div className="border-t border-slate-200 pt-3 grid grid-cols-2 gap-2 text-center">
                      <div className="bg-white py-2 rounded-xl border border-slate-100 shadow-sm">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Warna</p>
                        <p className="font-semibold text-blue-900 text-sm truncate px-1">{selectedShoe.color || '-'}</p>
                      </div>
                      <div className="bg-white py-2 rounded-xl border border-slate-100 shadow-sm">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Jenis</p>
                        <p className="font-semibold text-blue-900 text-sm">{selectedShoe.type || 'Sneakers'}</p>
                      </div>
                      <div className="bg-white py-2 rounded-xl border border-slate-100 shadow-sm">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Kategori</p>
                        <p className="font-semibold text-blue-900 text-sm">{selectedShoe.gender || 'Unisex'}</p>
                      </div>
                      <div className="bg-white py-2 rounded-xl border border-slate-100 shadow-sm">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Kondisi</p>
                        <p className="font-semibold text-blue-900 text-sm">{selectedShoe.condition || 'Baru'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <FileText size={18} className="text-blue-500" /> Deskripsi Produk
                  </h3>
                  <div className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {selectedShoe.description ? selectedShoe.description : 
                      <i className="text-slate-400">Tidak ada deskripsi tambahan untuk produk ini.</i>
                    }
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100 rounded-b-3xl">
                <button 
                  onClick={() => handlePesan(selectedShoe, selectedSizeForOrder)}
                  disabled={!selectedSizeForOrder && parseSizes(selectedShoe.size).length > 1}
                  className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-base transition-all shadow-md ${
                    (!selectedSizeForOrder && parseSizes(selectedShoe.size).length > 1)
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : selectedShoe.stock === 0 
                    ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-orange-200'
                    : 'bg-green-500 text-white hover:bg-green-600 shadow-green-200'
                  }`}
                >
                  {selectedShoe.stock === 0 ? <Clock size={20} /> : <MessageCircle size={20} />}
                  {(!selectedSizeForOrder && parseSizes(selectedShoe.size).length > 1)
                    ? 'Pilih Ukuran Dulu' 
                    : selectedShoe.stock === 0 
                    ? 'Tanya Restock via WA'
                    : `Pesan via WA`}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  };

  const AdminView = () => {
    const [pin, setPin] = useState('');
    const [loginError, setLoginError] = useState('');
    
    const [adminTab, setAdminTab] = useState(() => localStorage.getItem('adminTab') || 'stok'); 
    useEffect(() => { localStorage.setItem('adminTab', adminTab); }, [adminTab]);
    
    const [bukuKasTab, setBukuKasTab] = useState('pendapatan');

    const [activeTooltip, setActiveTooltip] = useState(null);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ 
      name: '', brand: '', color: '', price: '', stockDetails: [{ size: '', qty: '' }], 
      images: [], description: '', condition: 'Baru', gender: 'Unisex', type: 'Sneakers' 
    });
    
    const [isNewsFormOpen, setIsNewsFormOpen] = useState(false);
    const [editingNewsId, setEditingNewsId] = useState(null);
    const [newsFormData, setNewsFormData] = useState({ 
      statusType: 'NEW ITEM!', 
      shoeOption: '', 
      newShoeName: '', 
      newShoeBrand: '', 
      size: '', 
      description: '', 
      date: new Date().toISOString().split('T')[0], 
      images: [],
      isArchived: false
    });
    
    const [formError, setFormError] = useState('');

    const [isLogFormOpen, setIsLogFormOpen] = useState(false);
    const [logFormData, setLogFormData] = useState({ date: new Date().toISOString().split('T')[0], buyer: '', shoeId: '', soldSize: '', price: '', payment: 'Tunai/Cash', status: 'Lunas', note: '' });
    
    const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
    const [editingExpenseId, setEditingExpenseId] = useState(null);
    const [expenseFormData, setExpenseFormData] = useState({ date: new Date().toISOString().split('T')[0], itemName: '', category: 'Restock Barang', amount: '', note: '' });

    const [editingLogId, setEditingLogId] = useState(null);
    const [itemToDelete, setItemToDelete] = useState(null);

    const [reportFilter, setReportFilter] = useState('mingguan');

    const handleLogin = async (e) => {
      e.preventDefault();
      
      try {
        const response = await fetch('/api/verify-pin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: pin })
        });
        
        const data = await response.json();

        // Pastikan success bernilai true DAN token benar-benar ada
        if (response.ok && data.success && data.token) {
          await signInWithCustomToken(auth, data.token);
          setIsAdminLoggedIn(true);
          setLoginError('');
        } else {
          // Jika salah, hentikan proses dan tampilkan error
          setLoginError(data.message || 'PIN salah. Coba lagi.');
        }
      } catch (error) {
        console.error("Login error:", error);
        setLoginError('Terjadi kesalahan server saat mengecek PIN.');
      }
    };

    const compressImage = (file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
          const img = new Image();
          img.src = event.target.result;
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 800;
            const MAX_HEIGHT = 800;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
            } else {
              if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.7)); 
          };
        };
      });
    };

    const handleImageUpload = async (e, formType = 'shoe') => {
      const files = Array.from(e.target.files);
      if (files.length === 0) return;
      const compressedImages = await Promise.all(files.map(file => compressImage(file)));
      if (formType === 'shoe') {
        setFormData(prev => ({ ...prev, images: [...(prev.images || []), ...compressedImages] }));
      } else if (formType === 'news') {
        setNewsFormData(prev => ({ ...prev, images: [...(prev.images || []), ...compressedImages] }));
      }
    };

    const removeImage = (indexToRemove, formType = 'shoe') => {
      if (formType === 'shoe') {
        setFormData(prev => ({ ...prev, images: prev.images.filter((_, index) => index !== indexToRemove) }));
      } else if (formType === 'news') {
        setNewsFormData(prev => ({ ...prev, images: prev.images.filter((_, index) => index !== indexToRemove) }));
      }
    };

    const openForm = (shoe = null) => {
      setFormError('');
      if (shoe) { 
        let initialStockDetails = [];
        if (shoe.size) {
          const parsedSizes = shoe.size.split(',').map(s => s.trim()).filter(Boolean); 
          initialStockDetails = parsedSizes.map(sz => ({
            size: sz,
            qty: shoe.stockPerSize?.[sz] || 0
          }));
        }
        if (initialStockDetails.length === 0) {
          initialStockDetails = [{ size: '', qty: '' }];
        }

        setFormData({ 
          ...shoe, 
          description: shoe.description || '', 
          condition: shoe.condition || 'Baru', 
          gender: shoe.gender || 'Unisex', 
          type: shoe.type || 'Sneakers',
          color: shoe.color || '', 
          stockDetails: initialStockDetails
        }); 
        setEditingId(shoe.id); 
      } 
      else { 
        setFormData({ name: '', brand: '', color: '', price: '', stockDetails: [{ size: '', qty: '' }], images: [], description: '', condition: 'Baru', gender: 'Unisex', type: 'Sneakers' }); 
        setEditingId(null); 
      }
      setIsFormOpen(true);
    };

    const openNewsForm = (newsItem = null) => {
      setFormError('');
      if (newsItem) {
        setNewsFormData({ 
          ...newsItem,
          shoeOption: newsItem.shoeId ? newsItem.shoeId : 'new',
          newShoeName: newsItem.shoeId ? '' : newsItem.shoeName,
          newShoeBrand: newsItem.brand || '',
          description: newsItem.description || ''
        });
        setEditingNewsId(newsItem.id);
      } else {
        setNewsFormData({ 
          statusType: 'NEW ITEM!', 
          shoeOption: '', 
          newShoeName: '', 
          newShoeBrand: '', 
          size: '', 
          description: '', 
          date: new Date().toISOString().split('T')[0], 
          images: [],
          isArchived: false
        });
        setEditingNewsId(null);
      }
      setIsNewsFormOpen(true);
    };

    const openLogForm = (log = null) => {
      if (log) {
        setLogFormData({ ...log, soldSize: log.soldSize || '' });
        setEditingLogId(log.id);
      } else {
        setLogFormData({ date: new Date().toISOString().split('T')[0], buyer: '', shoeId: '', soldSize: '', price: '', payment: 'Tunai/Cash', status: 'Lunas', note: '' });
        setEditingLogId(null);
      }
      setIsLogFormOpen(true);
    };

    const openExpenseForm = (expense = null) => {
      if (expense) {
        setExpenseFormData({ ...expense });
        setEditingExpenseId(expense.id);
      } else {
        setExpenseFormData({ date: new Date().toISOString().split('T')[0], itemName: '', category: 'Restock Barang', amount: '', note: '' });
        setEditingExpenseId(null);
      }
      setIsExpenseFormOpen(true);
    };

    const toggleArchiveNews = async (item) => {
      if (!db) return;
      try {
        await setDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'news', String(item.id)), {
          ...item,
          isArchived: !item.isArchived
        });
      } catch (error) {
        console.error("Error archiving news:", error);
      }
    };

    const handleSaveStok = async () => {
      if (!formData.name || !formData.price) { setFormError("Nama dan Harga wajib diisi!"); return; }
      
      const validDetails = (formData.stockDetails || []).filter(d => d.size.trim() !== '');
      if (validDetails.length === 0) { setFormError("Minimal satu ukuran & stok harus diisi!"); return; }

      const calculatedSizeString = validDetails.map(d => d.size.trim()).join(', ');
      let calculatedTotalStock = 0;
      const cleanedStockPerSize = {};

      validDetails.forEach(d => {
        const qty = parseInt(d.qty) || 0;
        cleanedStockPerSize[d.size.trim()] = qty;
        calculatedTotalStock += qty;
      });

      if (!db) { setFormError("Database tidak tersedia!"); return; }
      
      const docId = editingId ? String(editingId) : String(Date.now());
      const shoeData = {
        name: formData.name,
        brand: formData.brand || '',
        color: formData.color || '', 
        size: calculatedSizeString,
        price: Number(formData.price),
        stock: calculatedTotalStock,
        stockPerSize: cleanedStockPerSize,
        images: formData.images || [],
        description: formData.description || '',
        condition: formData.condition || 'Baru',
        gender: formData.gender || 'Unisex',
        type: formData.type || 'Sneakers'
      };

      try {
        await setDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'shoes', docId), shoeData);
        setIsFormOpen(false);
      } catch (error) {
        console.error("Error saving shoe:", error);
        setFormError("Gagal menyimpan ke server.");
      }
    };

    const handleSaveNews = async () => {
      if (!newsFormData.statusType || !newsFormData.shoeOption || !newsFormData.size) { 
        setFormError("Status, Pilihan Barang, dan Ukuran wajib diisi!"); return; 
      }
      if (newsFormData.shoeOption === 'new' && !newsFormData.newShoeName) {
        setFormError("Nama sepatu baru wajib diisi!"); return;
      }
      if (!db) { setFormError("Database tidak tersedia!"); return; }
      
      const docId = editingNewsId ? String(editingNewsId) : String(Date.now());
      
      const isNewShoe = newsFormData.shoeOption === 'new';
      const selectedShoe = isNewShoe ? null : shoes.find(s => String(s.id) === String(newsFormData.shoeOption));

      const payload = {
        statusType: newsFormData.statusType,
        shoeId: isNewShoe ? '' : newsFormData.shoeOption,
        shoeName: isNewShoe ? newsFormData.newShoeName : (selectedShoe?.name || ''),
        brand: isNewShoe ? newsFormData.newShoeBrand : (selectedShoe?.brand || ''),
        size: newsFormData.size,
        description: newsFormData.description || '',
        date: newsFormData.date,
        images: newsFormData.images || [],
        isArchived: newsFormData.isArchived || false
      };

      try {
        await setDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'news', docId), payload);
        setIsNewsFormOpen(false);
      } catch (error) {
        console.error("Error saving news:", error);
        setFormError("Gagal menyimpan berita ke server.");
      }
    };

    const handleSaveLog = async () => {
      if (!logFormData.buyer || !logFormData.shoeId || !logFormData.price) { showAlert("Nama pembeli, Barang, dan Harga harus diisi!"); return; }
      if (!db) return;

      const docId = editingLogId ? String(editingLogId) : String(Date.now());
      const logData = { 
        date: logFormData.date, 
        buyer: logFormData.buyer, 
        shoeId: String(logFormData.shoeId),
        soldSize: logFormData.soldSize || '',
        price: Number(logFormData.price), 
        payment: logFormData.payment, 
        status: logFormData.status || 'Lunas', 
        note: logFormData.note
      };

      try {
        await setDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'logs', docId), logData);
        
        if (!editingLogId) {
          const purchasedShoe = shoes.find(s => String(s.id) === String(logFormData.shoeId));
          if (purchasedShoe) {
            const newStock = Math.max(0, purchasedShoe.stock - 1);
            let newStockPerSize = { ...(purchasedShoe.stockPerSize || {}) };
            
            if (logFormData.soldSize && newStockPerSize[logFormData.soldSize] > 0) {
               newStockPerSize[logFormData.soldSize] -= 1;
            }
            
            await setDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'shoes', String(logFormData.shoeId)), {
              ...purchasedShoe, stock: newStock, stockPerSize: newStockPerSize
            });
          }
        }

        setIsLogFormOpen(false);
        setLogFormData({ date: new Date().toISOString().split('T')[0], buyer: '', shoeId: '', soldSize: '', price: '', payment: 'Tunai/Cash', status: 'Lunas', note: '' });
        setEditingLogId(null);
      } catch (error) { console.error("Error saving log:", error); }
    };

    const handleSaveExpense = async () => {
      if (!expenseFormData.itemName || !expenseFormData.amount) { showAlert("Item dan Nominal wajib diisi!"); return; }
      if (!db) return;

      const docId = editingExpenseId ? String(editingExpenseId) : String(Date.now());
      const expData = {
        date: expenseFormData.date,
        itemName: expenseFormData.itemName,
        category: expenseFormData.category,
        amount: Number(expenseFormData.amount),
        note: expenseFormData.note
      };

      try {
        await setDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'expenses', docId), expData);
        
        setIsExpenseFormOpen(false);
        setExpenseFormData({ date: new Date().toISOString().split('T')[0], itemName: '', category: 'Restock Barang', amount: '', note: '' });
        setEditingExpenseId(null);
      } catch (error) { console.error("Error saving expense:", error); }
    };

    const handleDeleteLog = (id, shoeId) => { setItemToDelete({ type: 'log', id, shoeId }); };
    const handleDeleteShoe = (id) => { setItemToDelete({ type: 'shoe', id }); };
    const handleDeleteNews = (id) => { setItemToDelete({ type: 'news', id }); };
    const handleDeleteExpense = (id) => { setItemToDelete({ type: 'expense', id }); };

    const handleDuplicateShoe = (shoe) => {
      setFormError('');
      let initialStockDetails = [];
      if (shoe.size) {
        const parsedSizes = shoe.size.split(',').map(s => s.trim()).filter(Boolean);
        initialStockDetails = parsedSizes.map(sz => ({
          size: sz,
          qty: shoe.stockPerSize?.[sz] || 0
        }));
      }
      if (initialStockDetails.length === 0) {
        initialStockDetails = [{ size: '', qty: '' }];
      }
      setFormData({
        ...shoe,
        description: shoe.description || '',
        condition: shoe.condition || 'Baru',
        gender: shoe.gender || 'Unisex',
        type: shoe.type || 'Sneakers',
        color: shoe.color || '',
        stockDetails: initialStockDetails
      });
      setEditingId(null);
      setIsFormOpen(true);
    };

    const executeDelete = async () => {
      if (!db || !itemToDelete) return;
      
      if (itemToDelete.type === 'log') {
        try { 
          await deleteDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'logs', String(itemToDelete.id))); 
          
          const logToDelete = salesLogs.find(log => String(log.id) === String(itemToDelete.id));
          if (logToDelete) {
             const restoredShoe = shoes.find(s => String(s.id) === String(itemToDelete.shoeId));
             if (restoredShoe) {
               const newStock = restoredShoe.stock + 1;
               let newStockPerSize = { ...(restoredShoe.stockPerSize || {}) };
               
               if (logToDelete.soldSize) {
                  newStockPerSize[logToDelete.soldSize] = (newStockPerSize[logToDelete.soldSize] || 0) + 1;
               }
               
               await setDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'shoes', String(itemToDelete.shoeId)), {
                 ...restoredShoe, stock: newStock, stockPerSize: newStockPerSize
               });
             }
          }
        } catch (error) { console.error("Error deleting log:", error); }
      } else if (itemToDelete.type === 'shoe') {
        try { 
          await deleteDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'shoes', String(itemToDelete.id))); 
        } catch (error) { console.error("Error deleting:", error); }
      } else if (itemToDelete.type === 'news') {
        try { 
          await deleteDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'news', String(itemToDelete.id))); 
        } catch (error) { console.error("Error deleting news:", error); }
      } else if (itemToDelete.type === 'expense') {
        try { 
          await deleteDoc(doc(db, 'artifacts', safeAppId, 'public', 'data', 'expenses', String(itemToDelete.id))); 
        } catch (error) { console.error("Error deleting expense:", error); }
      }
      setItemToDelete(null);
    };

    const generateReportData = () => {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      let data = []; let currentTotal = 0; let previousTotal = 0; let periodText = "";
      
      const validLogs = salesLogs.filter(log => log.status === 'Lunas' || !log.status);
      const logsInPeriod = [];
      const expensesInPeriod = [];

      if (reportFilter === 'harian') {
        periodText = "hari";
        for (let i = 6; i >= 0; i--) {
          const targetDate = new Date(today); targetDate.setDate(today.getDate() - i);
          const dateStr = targetDate.toISOString().split('T')[0];
          
          const logsForDay = validLogs.filter(log => log.date === dateStr);
          logsInPeriod.push(...logsForDay);
          const totalRevenue = logsForDay.reduce((sum, log) => sum + log.price, 0);
          
          const expsForDay = expenses.filter(e => e.date === dateStr);
          expensesInPeriod.push(...expsForDay);

          data.push({ label: targetDate.toLocaleDateString('id-ID', { weekday: 'short' }), revenue: totalRevenue, items: logsForDay.length });
          if (i === 0) currentTotal = totalRevenue;
          if (i === 1) previousTotal = totalRevenue;
        }
      } else if (reportFilter === 'mingguan') {
        periodText = "minggu";
        for (let i = 3; i >= 0; i--) {
          const endDate = new Date(today); endDate.setDate(today.getDate() - (i * 7));
          const startDate = new Date(endDate); startDate.setDate(endDate.getDate() - 6);
          
          const logsForWeek = validLogs.filter(log => { const d = new Date(log.date); return d >= startDate && d <= endDate; });
          logsInPeriod.push(...logsForWeek);
          const totalRevenue = logsForWeek.reduce((sum, log) => sum + log.price, 0);

          const expsForWeek = expenses.filter(e => { const d = new Date(e.date); return d >= startDate && d <= endDate; });
          expensesInPeriod.push(...expsForWeek);

          data.push({ label: `M${4-i}`, revenue: totalRevenue, items: logsForWeek.length });
          if (i === 0) currentTotal = totalRevenue;
          if (i === 1) previousTotal = totalRevenue;
        }
      } else if (reportFilter === 'bulanan') {
        periodText = "bulan";
        for (let i = 5; i >= 0; i--) {
          const targetMonth = new Date(today.getFullYear(), today.getMonth() - i, 1);
          
          const logsForMonth = validLogs.filter(log => { const d = new Date(log.date); return d.getMonth() === targetMonth.getMonth() && d.getFullYear() === targetMonth.getFullYear(); });
          logsInPeriod.push(...logsForMonth);
          const totalRevenue = logsForMonth.reduce((sum, log) => sum + log.price, 0);

          const expsForMonth = expenses.filter(e => { const d = new Date(e.date); return d.getMonth() === targetMonth.getMonth() && d.getFullYear() === targetMonth.getFullYear(); });
          expensesInPeriod.push(...expsForMonth);

          data.push({ label: targetMonth.toLocaleDateString('id-ID', { month: 'short' }), revenue: totalRevenue, items: logsForMonth.length });
          if (i === 0) currentTotal = totalRevenue;
          if (i === 1) previousTotal = totalRevenue;
        }
      }

      const productCounts = {};
      const brandCounts = {};
      
      logsInPeriod.forEach(log => {
         const shoe = shoes.find(s => String(s.id) === String(log.shoeId));
         const name = shoe ? shoe.name : 'Sepatu (Dihapus)';
         const brand = shoe && shoe.brand ? shoe.brand : 'Tanpa Merek';
         
         productCounts[name] = (productCounts[name] || 0) + 1;
         brandCounts[brand] = (brandCounts[brand] || 0) + 1;
      });

      const topProducts = Object.entries(productCounts).sort((a,b) => b[1] - a[1]).slice(0, 3);
      const topBrands = Object.entries(brandCounts).sort((a,b) => b[1] - a[1]).slice(0, 3);

      const diff = currentTotal - previousTotal;
      const diffText = formatRupiah(Math.abs(diff));
      let insight = {};
      
      if (diff > 0) insight = { type: 'positive', text: `Mantap! Penjualan ${periodText} ini lebih tinggi ${diffText} dibandingkan ${periodText} lalu.` };
      else if (diff < 0) insight = { type: 'negative', text: `Penjualan ${periodText} ini menurun ${diffText} dibandingkan ${periodText} lalu.` };
      else insight = { type: 'neutral', text: `Penjualan ${periodText} ini setara dengan ${periodText} lalu.` };

      const totalItems = data.reduce((sum, d) => sum + d.items, 0);
      const periodTotalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);
      const periodTotalExpense = expensesInPeriod.reduce((sum, e) => sum + e.amount, 0);
      const periodNetProfit = periodTotalRevenue - periodTotalExpense;

      const averageRevenue = data.length > 0 ? periodTotalRevenue / data.length : 0;
      
      let peakPeriodLabel = '-';
      let peakPeriodRevenue = 0;
      
      data.forEach(d => {
        if (d.revenue > peakPeriodRevenue) {
          peakPeriodRevenue = d.revenue;
          peakPeriodLabel = d.label;
        }
      });

      const performaSentences = [
        `Titik penjualan tertinggi di grafik tercatat pada ${peakPeriodLabel} dengan pemasukan sebesar ${formatRupiah(peakPeriodRevenue)}. Coba ingat strategi promosi apa yang digunakan saat itu.`,
        `Performa puncak toko terjadi di ${peakPeriodLabel} yang menyumbang pendapatan sebesar ${formatRupiah(peakPeriodRevenue)}. Fokuskan upaya pemasaran pada jam/hari tersebut.`,
        `Puncak transaksi terekam pada ${peakPeriodLabel} dengan perolehan ${formatRupiah(peakPeriodRevenue)}. Momentum ini menunjukkan daya beli tertinggi pelanggan.`,
        `Tingkat penjualan paling tinggi diraih pada ${peakPeriodLabel} senilai ${formatRupiah(peakPeriodRevenue)}. Analisis lebih lanjut dapat membantu memetakan strategi jualan ke depan.`
      ];
      
      const sentenceIndex = peakPeriodRevenue > 0 ? (peakPeriodRevenue % performaSentences.length) : 0;
      const skalaPerformaText = peakPeriodRevenue === 0 
        ? 'Belum ada data transaksi lunas yang memadai untuk dianalisis sistem pada periode ini.' 
        : performaSentences[sentenceIndex];

      const detailedStats = { totalItems, averageRevenue, peakPeriodLabel, peakPeriodRevenue };

      return { data, insight, currentTotal, detailedStats, periodTotalRevenue, periodTotalExpense, periodNetProfit, skalaPerformaText, topProducts, topBrands };
    };

    const [dragIndex, setDragIndex] = useState(null);
    const dragOverItemStock = useRef(null);

    const handleDragEnd = () => {
      if (dragIndex !== null && dragOverItemStock.current !== null && dragIndex !== dragOverItemStock.current) {
        const newDetails = [...formData.stockDetails];
        const draggedItem = newDetails.splice(dragIndex, 1)[0];
        newDetails.splice(dragOverItemStock.current, 0, draggedItem);
        setFormData({ ...formData, stockDetails: newDetails });
      }
      setDragIndex(null);
      dragOverItemStock.current = null;
    };

    const handleTouchMove = (e) => {
      const touchLocation = e.targetTouches[0];
      const element = document.elementFromPoint(touchLocation.clientX, touchLocation.clientY);
      if (element) {
          const row = element.closest('[data-drag-index]');
          if (row) {
              const targetIndex = row.getAttribute('data-drag-index');
              if (targetIndex !== null && targetIndex !== undefined) {
                  dragOverItemStock.current = parseInt(targetIndex);
              }
          }
      }
    };

    if (!isAdminLoggedIn) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[90vh] px-4 relative print:hidden animate-in fade-in">
          <button onClick={() => setView('customer')} className="absolute top-6 left-4 sm:left-0 p-2.5 flex items-center gap-2 text-slate-500 hover:text-blue-600 bg-white rounded-full shadow-sm border border-slate-100 transition-colors">
            <ChevronLeft size={20} /> <span className="text-sm font-bold pr-3">Kembali ke Katalog</span>
          </button>
          
          <div className="bg-white p-10 rounded-[2rem] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] border border-slate-50 max-w-[360px] w-full text-center mt-10">
            <div className="bg-blue-50/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5">
              <Lock size={28} className="text-blue-600" strokeWidth={2.5} />
            </div>
            <h2 className="text-xl font-extrabold text-blue-950 mb-2">Area Khusus Admin</h2>
            <p className="text-xs text-slate-500 mb-8 font-medium">Masukkan PIN untuk masuk ke sistem.</p>
            <form onSubmit={handleLogin}>
              <input 
                type="password" 
                inputMode="numeric"
                maxLength="6" 
                placeholder="P I N" 
                className="w-full text-center text-xl tracking-[0.4em] p-3.5 border border-slate-200 rounded-xl mb-5 focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all placeholder:tracking-widest placeholder:text-slate-400 placeholder:text-sm placeholder:font-medium" 
                value={pin} 
                onChange={(e) => setPin(e.target.value)} 
              />
              {loginError && <p className="text-red-500 text-xs mb-4 font-bold -mt-2">{loginError}</p>}
              <button type="submit" className="w-full bg-blue-600 text-white font-bold text-base py-3.5 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-colors">
                Masuk
              </button>
            </form>
          </div>
        </div>
      );
    }

    const { data: chartData, insight, currentTotal, detailedStats, periodTotalRevenue, periodTotalExpense, periodNetProfit, skalaPerformaText, topProducts, topBrands } = generateReportData();
    const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1);
    
    const totalLunas = salesLogs.filter(log => log.status === 'Lunas' || !log.status).reduce((sum, log) => sum + log.price, 0);
    const totalTertunda = salesLogs.filter(log => log.status === 'Belum Lunas').reduce((sum, log) => sum + log.price, 0);
    const totalPengeluaranKeseluruhan = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const labaBersihKeseluruhan = totalLunas - totalPengeluaranKeseluruhan;

    return (
      <>
        {/* --- TAMPILAN NORMAL --- */}
        <div className="pb-28 pt-6 px-4 max-w-lg mx-auto relative min-h-screen print:hidden animate-in fade-in">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-blue-900">Dashboard Admin</h1>
            <button onClick={() => setIsAdminLoggedIn(false)} className="p-2 text-slate-400 hover:text-red-500 bg-white rounded-full shadow-sm border border-slate-100">
              <LogOut size={20} />
            </button>
          </div>

          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-blue-50 mb-6 relative overflow-x-auto">
            <button onClick={() => setAdminTab('stok')} className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all min-w-[90px] ${adminTab === 'stok' ? 'bg-blue-100 text-blue-800' : 'text-slate-400'}`}>Stok</button>
            <button onClick={() => setAdminTab('berita')} className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all min-w-[90px] ${adminTab === 'berita' ? 'bg-blue-100 text-blue-800' : 'text-slate-400'}`}>Berita</button>
            <button onClick={() => setAdminTab('catatan')} className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all min-w-[90px] ${adminTab === 'catatan' ? 'bg-blue-100 text-blue-800' : 'text-slate-400'}`}>Buku Kas</button>
            <button onClick={() => setAdminTab('laporan')} className={`flex-1 py-3 text-sm font-bold rounded-lg transition-all min-w-[90px] ${adminTab === 'laporan' ? 'bg-blue-100 text-blue-800' : 'text-slate-400'}`}>Laporan</button>
          </div>

          {/* --- TAB BERITA ADMIN --- */}
          {adminTab === 'berita' && (
            <div className="space-y-4 animate-in fade-in pb-10">
              <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-3xl p-6 text-white shadow-md relative overflow-hidden mb-6">
                <Bell size={100} className="absolute -right-6 -bottom-6 text-white opacity-10" />
                <p className="text-indigo-100 text-sm font-bold tracking-wider uppercase mb-1">Pengumuman Pelanggan</p>
                <p className="text-2xl font-extrabold leading-tight">
                  Status & Restock
                </p>
                <div className="mt-4 bg-white/20 inline-block px-3 py-1.5 rounded-xl backdrop-blur-sm border border-white/20">
                  <p className="text-xs font-bold text-white">{news.length} Info Terbuat</p>
                </div>
              </div>

              {news.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-3xl border border-blue-50 border-dashed">
                  <Bell size={48} className="mx-auto mb-3 text-slate-300" />
                  <p className="text-slate-500 font-medium">Belum ada berita dibuat.</p>
                </div>
              ) : (
                news.map(item => (
                  <div key={item.id} className={`bg-white rounded-2xl shadow-sm border transition-all overflow-hidden ${item.isArchived ? 'border-slate-200 opacity-60' : 'border-slate-100'}`}>
                    <div className="p-4 flex gap-4">
                      {item.images && item.images.length > 0 ? (
                         <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-100 shrink-0 bg-slate-50">
                           <img src={item.images[0]} alt="berita" className="w-full h-full object-cover" />
                         </div>
                      ) : (
                         <div className="w-20 h-20 rounded-xl border border-slate-100 shrink-0 bg-blue-50 flex items-center justify-center">
                           <Bell size={24} className="text-blue-300" />
                         </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-bold text-slate-400 mb-1 flex items-center gap-1">
                          <Calendar size={12} /> {new Date(item.date).toLocaleDateString('id-ID')}
                          {item.isArchived && <span className="bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded ml-2 uppercase text-[8px] tracking-widest">DIARSIPKAN</span>}
                        </div>
                        
                        <div className="mb-3">
                          <p className="text-sm font-bold text-blue-600 tracking-wide mb-1">{item.statusType}</p>
                          <h3 className="font-extrabold text-blue-950 text-2xl leading-tight">
                            {item.brand ? `${item.brand} ${item.shoeName}` : item.shoeName}
                          </h3>
                        </div>
                        
                        <p className="text-xs text-slate-500 font-medium mb-1">{language === 'en' ? 'Size' : 'Ukuran'}: {item.size}</p>
                        {item.description && item.description.trim() !== '' && (
                           <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{item.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="bg-slate-50 px-4 py-3 border-t border-slate-100 flex justify-end gap-2">
                      <button onClick={() => toggleArchiveNews(item)} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors flex items-center gap-1">
                        {item.isArchived ? <Eye size={14}/> : <Archive size={14}/>} {item.isArchived ? 'Tampilkan' : 'Arsipkan'}
                      </button>
                      <button onClick={() => openNewsForm(item)} className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors flex items-center gap-1"><Edit size={14}/> Edit</button>
                      <button onClick={() => handleDeleteNews(item.id)} className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors flex items-center gap-1"><Trash2 size={14}/> Hapus</button>
                    </div>
                  </div>
                ))
              )}
              
              <button onClick={() => openNewsForm()} className="fixed bottom-10 right-6 bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 z-40 flex items-center gap-2">
                <Plus size={24} /> <span className="font-bold pr-2">Tambah Berita</span>
              </button>
            </div>
          )}

          {/* --- TAB LAPORAN --- */}
          {adminTab === 'laporan' && (
            <div className="space-y-6 animate-in fade-in">
              <div className="bg-white p-5 rounded-3xl shadow-sm border border-blue-50">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-bold text-blue-900 flex items-center gap-2"><BarChart3 size={20} className="text-blue-500" /> Grafik Penjualan</h2>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => window.print()} 
                      className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors border border-blue-100 shadow-sm" 
                      title="Unduh PDF Laporan"
                    >
                      <Download size={18} />
                    </button>
                    <select value={reportFilter} onChange={(e) => setReportFilter(e.target.value)} className="bg-slate-50 border border-blue-100 text-blue-800 text-xs rounded-lg font-bold px-2 py-1.5 outline-none">
                      <option value="harian">7 Hari</option><option value="mingguan">4 Minggu</option><option value="bulanan">6 Bulan</option>
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Total Pendapatan</p>
                    <p className="text-2xl font-extrabold text-blue-950">{formatRupiahSingkat(periodTotalRevenue)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">
                      {language === 'en'
                        ? `Net Profit (${reportFilter === 'harian' ? '7 Days' : reportFilter === 'mingguan' ? '4 Weeks' : '6 Months'})`
                        : `Laba Bersih (${reportFilter === 'harian' ? '7 Hari' : reportFilter === 'mingguan' ? '4 Minggu' : '6 Bulan'})`
                      }
                    </p>
                    <p className={`text-2xl font-extrabold ${periodNetProfit >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                       {formatRupiahSingkat(periodNetProfit)}
                    </p>
                  </div>
                </div>
                
                <div className="h-56 flex items-end justify-between gap-1 sm:gap-2 pb-6 pt-4 mt-6 relative border-b border-slate-100 pl-8">
                  <div className="absolute inset-0 pl-8 flex flex-col justify-between pointer-events-none pb-6 opacity-30 z-0">
                    <div className="border-b border-dashed border-slate-300 w-full"></div>
                    <div className="border-b border-dashed border-slate-300 w-full"></div>
                    <div className="border-b border-dashed border-slate-300 w-full"></div>
                  </div>
                  <div className="absolute left-0 top-4 bottom-6 flex flex-col justify-between pointer-events-none opacity-50 text-[9px] font-bold text-slate-500 z-0">
                    <span>{formatRupiahSingkat(maxRevenue)}</span>
                    <span>{formatRupiahSingkat(maxRevenue / 2)}</span>
                    <span>0</span>
                  </div>

                  {chartData.map((d, idx) => {
                    const isCurrent = idx === chartData.length - 1;
                    return (
                      <div 
                        key={idx} 
                        className="flex flex-col items-center flex-1 h-full justify-end relative cursor-pointer z-10"
                        onClick={() => setActiveTooltip(activeTooltip === idx ? null : idx)}
                      >
                        <div className={`absolute -top-10 bg-slate-800 text-white text-[10px] py-1 px-2 rounded transition-opacity z-20 whitespace-nowrap text-center ${activeTooltip === idx ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                          <p className="font-bold">{formatRupiahSingkat(d.revenue)}</p><p className="text-slate-300">{d.items} Brg</p>
                        </div>
                        {d.items > 0 && <span className="text-[10px] font-bold text-blue-600 mb-1">{d.items} pcs</span>}
                        <div className={`w-full max-w-[40px] rounded-t-lg transition-all duration-500 ${isCurrent ? 'bg-blue-500' : activeTooltip === idx ? 'bg-blue-300' : 'bg-blue-100'}`} style={{ height: `${Math.max((d.revenue / maxRevenue) * 100, d.revenue > 0 ? 5 : 0)}%` }} />
                        <span className={`absolute -bottom-6 text-[10px] sm:text-xs font-medium whitespace-nowrap ${isCurrent ? 'text-blue-900 font-bold' : 'text-slate-400'}`}>{d.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className={`p-5 rounded-3xl shadow-sm border flex items-start gap-4 ${insight.type === 'positive' ? 'bg-green-50 border-green-100' : insight.type === 'negative' ? 'bg-orange-50 border-orange-100' : 'bg-blue-50 border-blue-100'}`}>
                <div className="p-3 rounded-2xl bg-white shadow-sm shrink-0">
                  {insight.type === 'positive' && <TrendingUp className="text-green-500" size={24} />}
                  {insight.type === 'negative' && <TrendingDown className="text-orange-500" size={24} />}
                  {insight.type === 'neutral' && <Minus className="text-blue-500" size={24} />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 mb-1">Catatan Admin</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{insight.text}</p>
                </div>
              </div>

              {/* FITUR BARU: PRODUK & MEREK TERLARIS */}
              <div className="bg-white p-5 rounded-3xl shadow-sm border border-blue-50">
                <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                  <Award size={18} className="text-blue-500" /> Analisis Paling Laris (Periode Ini)
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-3 text-center border-b border-slate-200 pb-2">Top 3 Produk</p>
                    <ul className="space-y-2">
                      {topProducts.length > 0 ? topProducts.map(([name, count], i) => (
                        <li key={i} className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-slate-700 truncate pr-2 w-3/4">{i+1}. {name}</span>
                          <span className="font-bold text-blue-600 shrink-0">{count}x</span>
                        </li>
                      )) : <p className="text-xs text-center text-slate-400 italic py-2">Belum ada data</p>}
                    </ul>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-3 text-center border-b border-slate-200 pb-2">Top Merek</p>
                    <ul className="space-y-2">
                      {topBrands.length > 0 ? topBrands.map(([brand, count], i) => (
                        <li key={i} className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-slate-700 truncate pr-2">{i+1}. {brand}</span>
                          <span className="font-bold text-green-600 shrink-0">{count}x</span>
                        </li>
                      )) : <p className="text-xs text-center text-slate-400 italic py-2">Belum ada data</p>}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl shadow-sm border border-blue-50">
                <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                  <FileText size={18} className="text-blue-500" /> Rincian Lanjutan
                </h3>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col justify-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Barang Terjual</p>
                    <p className="text-xl font-extrabold text-blue-950 leading-none">{detailedStats.totalItems} <span className="text-xs font-medium text-slate-500 ml-1">Pcs</span></p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col justify-center">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">
                      {language === 'en'
                        ? `Average / ${reportFilter === 'harian' ? 'Day' : reportFilter === 'mingguan' ? 'Week' : 'Month'}`
                        : `Rata-rata / ${reportFilter === 'harian' ? 'Hari' : reportFilter === 'mingguan' ? 'Minggu' : 'Bulan'}`
                      }
                    </p>
                    <p className="text-lg font-extrabold text-blue-950 leading-none">{formatRupiahSingkat(detailedStats.averageRevenue)}</p>
                  </div>
                </div>

                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                  <p className="text-xs text-blue-900 leading-relaxed">
                    <span className="font-bold text-blue-700">Skala Performa:</span> {skalaPerformaText}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* --- TAB STOK SEPATU --- */}
          {adminTab === 'stok' && (
            <div className="space-y-4 animate-in fade-in">
              {shoes.map(shoe => (
                <div key={shoe.id} className="bg-white p-4 rounded-2xl shadow-sm border border-blue-50 flex gap-4 items-center">
                  <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-100 shrink-0 bg-slate-50 flex items-center justify-center">
                    {shoe.images && shoe.images.length > 0 ? <img src={shoe.images[0]} alt={shoe.name} className="w-full h-full object-cover" /> : <Camera size={24} className="text-slate-300" />}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-blue-950 leading-tight text-lg">{shoe.name}</h3>
                    <div className="flex flex-wrap gap-1.5 text-sm text-slate-500 mt-1.5 mb-2">
                      <span>{language === 'en' ? 'Size' : 'Uk'}: {shoe.size}</span> • <span>{formatRupiah(shoe.price)}</span>
                      {shoe.color && <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold">{shoe.color}</span>}
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold">{shoe.condition || 'Baru'}</span>
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold">{shoe.gender || 'Unisex'}</span>
                    </div>
                    {/* INFO STOK DETAIL PER UKURAN */}
                    <div className="mt-2">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-bold inline-block mb-2 ${shoe.stock > 2 ? 'bg-green-100 text-green-700' : shoe.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                        Total Stok: {shoe.stock}
                      </span>
                      {shoe.stockPerSize && Object.keys(shoe.stockPerSize).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {parseSizes(shoe.size).map((sz) => {
                            const qty = shoe.stockPerSize[sz] !== undefined ? shoe.stockPerSize[sz] : 0;
                            return (
                              <span key={sz} className="text-[10px] bg-slate-100 border border-slate-200 text-slate-600 px-1.5 py-0.5 rounded">
                                Sz {sz}: <b className={qty === 0 ? 'text-red-500' : 'text-blue-600'}>{qty}</b>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button onClick={() => handleDuplicateShoe(shoe)} title={language === 'en' ? 'Duplicate' : 'Duplikat'} className="p-2.5 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors"><Copy size={18} /></button>
                    <button onClick={() => openForm(shoe)} title={language === 'en' ? 'Edit' : 'Edit'} className="p-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"><Edit size={18} /></button>
                    <button onClick={() => handleDeleteShoe(shoe.id)} title={language === 'en' ? 'Delete' : 'Hapus'} className="p-2.5 rounded-lg transition-colors bg-red-50 text-red-600 hover:bg-red-100">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
              <button onClick={() => openForm()} className="fixed bottom-10 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 z-40 flex items-center gap-2">
                <Plus size={24} /> <span className="font-bold pr-2">Tambah Sepatu</span>
              </button>
            </div>
          )}

          {/* --- TAB BUKU KAS (CRUD & PENGELUARAN) --- */}
          {adminTab === 'catatan' && (
            <div className="space-y-4 animate-in fade-in pb-10">
              
              {/* DASHBOARD KEUANGAN MASTER */}
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 text-white shadow-md relative overflow-hidden mb-6">
                <Wallet size={100} className="absolute -right-6 -bottom-6 text-white opacity-10" />
                
                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold tracking-wider uppercase mb-1">Total Pendapatan</p>
                    <p className="text-xl font-extrabold text-green-400">{formatRupiahSingkat(totalLunas)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold tracking-wider uppercase mb-1">Total Pengeluaran</p>
                    <p className="text-xl font-extrabold text-red-400">{formatRupiahSingkat(totalPengeluaranKeseluruhan)}</p>
                  </div>
                </div>

                <div className="border-t border-slate-700 pt-5">
                  <p className="text-slate-400 text-xs font-bold tracking-wider uppercase mb-1">Laba Bersih (Net Profit)</p>
                  <p className={`text-3xl font-extrabold leading-tight ${labaBersihKeseluruhan >= 0 ? 'text-white' : 'text-red-300'}`}>
                    {formatRupiah(labaBersihKeseluruhan)}
                  </p>
                </div>
                
                {totalTertunda > 0 && (
                  <div className="mt-4 text-slate-300 text-xs font-medium flex items-center gap-1.5">
                    <span className="bg-orange-500/80 px-2 py-0.5 rounded text-white text-[10px] uppercase tracking-wider shadow-sm">Tertunda</span>
                    <span>{formatRupiah(totalTertunda)}</span>
                  </div>
                )}
              </div>

              {/* TOGGLE SUB-TAB BUKU KAS */}
              <div className="flex bg-slate-200/50 p-1 rounded-xl mb-4">
                 <button onClick={() => setBukuKasTab('pendapatan')} className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${bukuKasTab === 'pendapatan' ? 'bg-white shadow-sm text-green-700' : 'text-slate-500 hover:text-slate-700'}`}>Pendapatan</button>
                 <button onClick={() => setBukuKasTab('pengeluaran')} className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${bukuKasTab === 'pengeluaran' ? 'bg-white shadow-sm text-red-700' : 'text-slate-500 hover:text-slate-700'}`}>Pengeluaran</button>
              </div>

              {/* LIST PENDAPATAN */}
              {bukuKasTab === 'pendapatan' && (
                <>
                  {salesLogs.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-3xl border border-blue-50"><FileText size={48} className="mx-auto mb-3 text-slate-300" /><p className="text-slate-500">Belum ada penjualan.</p></div>
                  ) : (
                    salesLogs.map(log => {
                      const purchasedShoe = shoes.find(s => String(s.id) === String(log.shoeId)) || { name: 'Sepatu (Dihapus)' };
                      return (
                        <div key={log.id} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
                          <div className="flex justify-between items-start mb-3 border-b border-slate-50 pb-3">
                            <div className="flex items-center gap-2 text-sm text-slate-500 font-medium"><Calendar size={16} className="text-blue-400" />{new Date(log.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                            <div className="flex gap-2">
                              <span className="text-blue-700 font-bold bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100 text-xs">{log.payment}</span>
                              <span className={`font-bold px-2.5 py-1 rounded-lg border text-xs ${log.status === 'Belum Lunas' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-green-50 text-green-600 border-green-100'}`}>{log.status || 'Lunas'}</span>
                            </div>
                          </div>
                          <div className="mb-2 flex items-start gap-2"><User size={18} className="text-slate-400 mt-0.5 shrink-0" /><div><p className="text-xs text-slate-500">Pembeli</p><p className="font-bold text-blue-950 text-lg leading-tight">{log.buyer}</p></div></div>
                          <div className="mb-3 flex items-start gap-2">
                            <Package size={18} className="text-slate-400 mt-0.5 shrink-0" />
                            <div>
                              <p className="text-xs text-slate-500">Barang</p>
                              <p className="font-semibold text-blue-900 leading-tight">
                                {purchasedShoe.name} {log.soldSize && <span className="text-xs text-slate-500 font-normal ml-1">(Sz {log.soldSize})</span>}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex justify-between items-end mt-4 pt-4 border-t border-slate-100">
                            <div className="flex flex-col gap-3">
                              {log.note && <p className="text-xs text-slate-500 italic max-w-[150px] line-clamp-2">"{log.note}"</p>}
                              <div className="flex gap-2">
                                <button onClick={() => openLogForm(log)} className="p-2 bg-slate-50 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-100"><Edit size={16} /></button>
                                <button onClick={() => handleDeleteLog(log.id, log.shoeId)} className="p-2 rounded-lg transition-colors border bg-slate-50 border-slate-100 text-slate-500 hover:text-red-500 hover:bg-red-50">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </div>
                            <p className={`text-xl font-extrabold ${log.status === 'Belum Lunas' ? 'text-orange-500' : 'text-green-600'}`}>+ {formatRupiah(log.price)}</p>
                          </div>
                        </div>
                      )
                    })
                  )}
                  <button onClick={() => openLogForm()} className="fixed bottom-10 right-6 bg-green-500 text-white p-4 rounded-full shadow-lg shadow-green-200 hover:bg-green-600 z-40 flex items-center gap-2">
                    <Plus size={24} /> <span className="font-bold pr-2">Catat Penjualan</span>
                  </button>
                </>
              )}

              {/* LIST PENGELUARAN */}
              {bukuKasTab === 'pengeluaran' && (
                <>
                  {expenses.length === 0 ? (
                    <div className="text-center py-10 bg-white rounded-3xl border border-red-50"><Wallet size={48} className="mx-auto mb-3 text-red-200" /><p className="text-slate-500">Belum ada pengeluaran tercatat.</p></div>
                  ) : (
                    expenses.map(exp => (
                      <div key={exp.id} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
                        <div className="flex justify-between items-start mb-3 border-b border-slate-50 pb-3">
                          <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                             <Calendar size={16} className="text-red-400" />
                             {new Date(exp.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                          <span className="text-red-700 font-bold bg-red-50 px-2.5 py-1 rounded-lg border border-red-100 text-[10px] uppercase">
                             {exp.category}
                          </span>
                        </div>
                        <div className="mb-3">
                           <p className="text-xs text-slate-500 mb-1">Item / Keperluan</p>
                           <p className="font-bold text-slate-800 text-lg leading-tight">{exp.itemName}</p>
                        </div>
                        
                        <div className="flex justify-between items-end mt-4 pt-4 border-t border-slate-100">
                          <div className="flex flex-col gap-3">
                            {exp.note && <p className="text-xs text-slate-500 italic max-w-[150px] line-clamp-2">"{exp.note}"</p>}
                            <div className="flex gap-2">
                              <button onClick={() => openExpenseForm(exp)} className="p-2 bg-slate-50 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-100"><Edit size={16} /></button>
                              <button onClick={() => handleDeleteExpense(exp.id)} className="p-2 rounded-lg transition-colors border bg-slate-50 border-slate-100 text-slate-500 hover:text-red-500 hover:bg-red-50">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                          <p className="text-xl font-extrabold text-red-600">- {formatRupiah(exp.amount)}</p>
                        </div>
                      </div>
                    ))
                  )}
                  <button onClick={() => openExpenseForm()} className="fixed bottom-10 right-6 bg-red-500 text-white p-4 rounded-full shadow-lg shadow-red-200 hover:bg-red-600 z-40 flex items-center gap-2">
                    <Plus size={24} /> <span className="font-bold pr-2">Catat Pengeluaran</span>
                  </button>
                </>
              )}
            </div>
          )}

          {/* FORM MODAL STOK SEPATU */}
          {isFormOpen && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-[60] p-0 sm:p-4">
              <div className="bg-white w-full sm:max-w-md rounded-t-[2rem] sm:rounded-3xl p-6 shadow-2xl h-[90vh] sm:h-auto overflow-y-auto pb-24">
                <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 pb-2 border-b border-slate-100">
                  <h2 className="text-xl font-bold text-blue-900">{editingId ? 'Edit Sepatu' : 'Tambah Sepatu'}</h2>
                  <button onClick={() => setIsFormOpen(false)} className="p-2 bg-slate-100 rounded-full"><X size={20} /></button>
                </div>
                {formError && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm font-bold rounded-xl">{formError}</div>}
                <div className="space-y-4">
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 border-dashed">
                    <label className="block text-sm font-bold text-blue-900 mb-3">Foto Barang</label>
                    <div className="flex flex-wrap gap-3">
                      {formData.images.map((img, idx) => (
                        <div key={idx} className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                          <img src={img} alt="preview" className="w-full h-full object-cover" />
                          <button onClick={() => removeImage(idx, 'shoe')} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600 transition-colors"><X size={14} /></button>
                        </div>
                      ))}
                      <label className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex flex-col items-center justify-center bg-white border-2 border-dashed border-blue-300 rounded-xl cursor-pointer hover:bg-blue-50 text-blue-500 transition-colors shadow-sm">
                        <Camera size={24} className="mb-1" />
                        <span className="text-[10px] font-bold">Upload Foto</span>
                        <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'shoe')} />
                      </label>
                    </div>
                  </div>
                  <div><label className="block text-sm font-bold text-blue-900 mb-1">Nama Sepatu</label><input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none" /></div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-bold text-blue-900 mb-1">Merek</label><input type="text" value={formData.brand} onChange={(e) => setFormData({...formData, brand: e.target.value})} className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none" /></div>
                    <div><label className="block text-sm font-bold text-blue-900 mb-1">Warna</label><input type="text" placeholder="Cth: Hitam Putih" value={formData.color} onChange={(e) => setFormData({...formData, color: e.target.value})} className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none" /></div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-1 mt-2">Harga Jual (Rp)</label>
                    <input 
                      type="text" 
                      value={formData.price ? new Intl.NumberFormat('id-ID').format(formData.price) : ''} 
                      onChange={(e) => { 
                        const val = e.target.value.replace(/\D/g, ''); 
                        setFormData({...formData, price: val ? Number(val) : ''}); 
                      }} 
                      className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none" 
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-bold text-blue-900 mb-1">Kondisi</label>
                      <select value={formData.condition} onChange={(e) => setFormData({...formData, condition: e.target.value})} className="w-full p-3 border border-blue-100 rounded-xl bg-slate-50 outline-none text-sm font-medium">
                        <option value="Baru">Baru</option><option value="Bekas">Bekas</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-blue-900 mb-1">Kategori</label>
                      <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})} className="w-full p-3 border border-blue-100 rounded-xl bg-slate-50 outline-none text-sm font-medium">
                        <option value="Unisex">Unisex</option><option value="Pria">Pria</option><option value="Wanita">Wanita</option><option value="Anak">Anak</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-blue-900 mb-1">Jenis</label>
                      <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} className="w-full p-3 border border-blue-100 rounded-xl bg-slate-50 outline-none text-sm font-medium">
                        <option value="Tennis">Tennis</option>
                        <option value="Sneakers">Sneakers</option>
                        <option value="Running">Running</option>
                        <option value="Slip-on">Slip-on</option>
                        <option value="Sandal">Sandal</option>
                        <option value="Formal">Formal</option>
                      </select>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-2">
                    <label className="block text-sm font-bold text-blue-900 mb-2 flex items-center justify-between">
                      <span>Rincian Stok per Ukuran</span>
                      <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs">
                        Total: {formData.stockDetails.reduce((sum, item) => sum + (parseInt(item.qty) || 0), 0)}
                      </span>
                    </label>
                    
                    {formData.stockDetails.map((detail, index) => (
                      <div 
                        key={index} 
                        data-drag-index={index}
                        draggable
                        onDragStart={() => setDragIndex(index)}
                        onDragEnter={() => dragOverItemStock.current = index}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => e.preventDefault()}
                        onTouchStart={() => setDragIndex(index)}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleDragEnd}
                        className={`flex items-center gap-3 mb-2 p-2 rounded-xl transition-all border ${dragIndex === index ? 'bg-blue-50 opacity-70 border-blue-300 border-dashed scale-[0.98]' : 'bg-white border-slate-100 shadow-sm'}`}
                      >
                        <div className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-blue-600 touch-none p-1" title="Tarik untuk memindahkan">
                           <GripVertical size={20} />
                        </div>
                        <div className="flex-1">
                           <input
                              type="text"
                              placeholder="Size (Cth: 42)"
                              value={detail.size}
                              onChange={(e) => {
                                const newDetails = [...formData.stockDetails];
                                newDetails[index].size = e.target.value;
                                setFormData({ ...formData, stockDetails: newDetails });
                              }}
                              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 outline-none focus:border-blue-400 text-sm font-medium"
                           />
                        </div>
                        <div className="w-1/3">
                           <input
                              type="number"
                              min="0"
                              placeholder="Stok"
                              value={detail.qty}
                              onChange={(e) => {
                                const newDetails = [...formData.stockDetails];
                                newDetails[index].qty = e.target.value;
                                setFormData({ ...formData, stockDetails: newDetails });
                              }}
                              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 outline-none focus:border-blue-400 text-sm font-bold text-center"
                           />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newDetails = formData.stockDetails.filter((_, i) => i !== index);
                            setFormData({ ...formData, stockDetails: newDetails.length > 0 ? newDetails : [{ size: '', qty: '' }] });
                          }}
                          className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, stockDetails: [...formData.stockDetails, { size: '', qty: '' }] });
                      }}
                      className="w-full mt-2 py-2 border-2 border-dashed border-blue-300 text-blue-600 font-bold rounded-xl text-sm hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus size={16} /> Tambah Ukuran
                    </button>
                  </div>
                  
                  <div><label className="block text-sm font-bold text-blue-900 mb-1">Deskripsi Detail (Opsional)</label><textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none text-sm" rows="3" placeholder="Bahan nyaman, cocok untuk santai..." /></div>
                  <button onClick={handleSaveStok} className="w-full mt-2 bg-blue-600 text-white font-bold py-4 rounded-xl shadow-md hover:bg-blue-700 transition-colors">Simpan Data Sepatu</button>
                </div>
              </div>
            </div>
          )}

          {/* FORM MODAL BERITA STOK & UPDATE */}
          {isNewsFormOpen && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-[60] p-0 sm:p-4">
              <div className="bg-white w-full sm:max-w-md rounded-t-[2rem] sm:rounded-3xl p-6 shadow-2xl h-[90vh] sm:h-auto overflow-y-auto">
                <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 pb-2 border-b border-slate-100">
                  <h2 className="text-xl font-bold text-blue-900">{editingNewsId ? 'Edit Berita' : 'Tambah Berita Stok'}</h2>
                  <button onClick={() => setIsNewsFormOpen(false)} className="p-2 bg-slate-100 rounded-full"><X size={20} /></button>
                </div>
                {formError && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm font-bold rounded-xl">{formError}</div>}
                <div className="space-y-4">
                  
                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-1">Tanggal Berita</label>
                    <ModernDatePicker 
                      selectedDate={newsFormData.date} 
                      onDateChange={(d) => setNewsFormData({...newsFormData, date: d})} 
                    />
                  </div>

                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 border-dashed">
                    <label className="block text-sm font-bold text-blue-900 mb-3">Foto Barang (Opsional)</label>
                    <div className="flex flex-wrap gap-3">
                      {newsFormData.images.map((img, idx) => (
                        <div key={idx} className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                          <img src={img} alt="preview news" className="w-full h-full object-cover" />
                          <button onClick={() => removeImage(idx, 'news')} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600 transition-colors"><X size={14} /></button>
                        </div>
                      ))}
                      <label className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex flex-col items-center justify-center bg-white border-2 border-dashed border-blue-300 rounded-xl cursor-pointer hover:bg-blue-50 text-blue-500 transition-colors shadow-sm">
                        <Camera size={24} className="mb-1" />
                        <span className="text-[10px] font-bold">Upload Foto</span>
                        <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'news')} />
                      </label>
                    </div>
                  </div>

                  {/* FORM INPUT STATUS BARANG */}
                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-1">Status Barang</label>
                    <select 
                      value={newsFormData.statusType} 
                      onChange={(e) => setNewsFormData({...newsFormData, statusType: e.target.value})} 
                      className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none font-bold text-blue-700"
                    >
                      <option value="NEW ITEM!">NEW ITEM!</option>
                      <option value="RESTOCK SEGERA!">RESTOCK SEGERA!</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-1">Pilih Barang / Sepatu</label>
                    <select 
                      value={newsFormData.shoeOption} 
                      onChange={(e) => setNewsFormData({...newsFormData, shoeOption: e.target.value})} 
                      className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none font-medium"
                    >
                      <option value="" disabled>-- Pilih Sepatu di Katalog --</option>
                      <option value="new" className="font-bold text-blue-600">+ Input Barang Baru</option>
                      {shoes.map(s => <option key={s.id} value={s.id}>{s.name} ({s.brand})</option>)}
                    </select>
                  </div>

                  {newsFormData.shoeOption === 'new' && (
                    <div className="grid grid-cols-2 gap-4 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                      <div>
                        <label className="block text-xs font-bold text-blue-900 mb-1">Nama Sepatu Baru</label>
                        <input 
                          type="text" 
                          placeholder="Cth: Air Max"
                          value={newsFormData.newShoeName} 
                          onChange={(e) => setNewsFormData({...newsFormData, newShoeName: e.target.value})} 
                          className="w-full p-2.5 border border-blue-100 rounded-xl bg-white outline-none text-sm" 
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-blue-900 mb-1">Merek (Opsional)</label>
                        <input 
                          type="text" 
                          placeholder="Cth: Nike"
                          value={newsFormData.newShoeBrand} 
                          onChange={(e) => setNewsFormData({...newsFormData, newShoeBrand: e.target.value})} 
                          className="w-full p-2.5 border border-blue-100 rounded-xl bg-white outline-none text-sm" 
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-1">Ukuran Tersedia</label>
                    <input 
                      type="text" 
                      placeholder="Cth: 42, 45 atau 43"
                      value={newsFormData.size} 
                      onChange={(e) => setNewsFormData({...newsFormData, size: e.target.value})} 
                      className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none font-medium" 
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-1">Deskripsi (Opsional)</label>
                    <textarea 
                      value={newsFormData.description} 
                      onChange={(e) => setNewsFormData({...newsFormData, description: e.target.value})} 
                      className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none text-sm" 
                      rows="3" 
                      placeholder="Stok akan segera ditambahkan besok siang..." 
                    />
                  </div>

                  <button onClick={handleSaveNews} className="w-full mt-4 bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-md hover:bg-indigo-700 transition-colors">
                    Simpan Berita Publik
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* FORM MODAL CATATAN PENJUALAN PENDAPATAN (Buku Kas) */}
          {isLogFormOpen && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-[60] p-0 sm:p-4">
              <div className="bg-white w-full sm:max-w-md rounded-t-[2rem] sm:rounded-3xl p-6 shadow-2xl h-[90vh] sm:h-auto overflow-y-auto">
                <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 pb-2 border-b border-slate-100">
                  <h2 className="text-xl font-bold text-blue-900">{editingLogId ? 'Edit Catatan Penjualan' : 'Catat Penjualan Baru'}</h2>
                  <button onClick={() => setIsLogFormOpen(false)} className="p-2 bg-slate-100 rounded-full"><X size={20} /></button>
                </div>
                <div className="space-y-4">
                  
                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-1">Tanggal</label>
                    <ModernDatePicker 
                      selectedDate={logFormData.date} 
                      onDateChange={(d) => setLogFormData({...logFormData, date: d})} 
                    />
                  </div>

                  <div><label className="block text-sm font-bold text-blue-900 mb-1">Nama Pembeli</label><input type="text" value={logFormData.buyer} onChange={(e) => setLogFormData({...logFormData, buyer: e.target.value})} className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none" /></div>
                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-1">Sepatu yang Dibeli</label>
                    <select value={logFormData.shoeId} onChange={(e) => { const sId = e.target.value; const sh = shoes.find(s => String(s.id) === sId); setLogFormData({...logFormData, shoeId: sId, price: sh ? sh.price : '', soldSize: ''}); }} className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none">
                      <option value="" disabled>-- Pilih Sepatu --</option>
                      {/* BUKU KAS PENDAPATAN: Logika Hanya Menampilkan Sepatu Berstok Atau Sepatu Yang Sedang Diedit Laporannya */}
                      {shoes.filter(s => s.stock > 0 || String(s.id) === String(logFormData.shoeId)).map(s => <option key={s.id} value={s.id}>{s.name} (Stok: {s.stock})</option>)}
                    </select>
                  </div>
                  
                  {/* UPDATE: PILIH UKURAN YANG TERJUAL (Untuk Memotong Stok Spesifik) */}
                  {logFormData.shoeId && (
                    <div>
                      <label className="block text-sm font-bold text-blue-900 mb-1">Ukuran yang Terjual</label>
                      <select 
                        value={logFormData.soldSize || ''} 
                        onChange={(e) => setLogFormData({...logFormData, soldSize: e.target.value})} 
                        className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none"
                      >
                        <option value="" disabled>-- Pilih Ukuran --</option>
                        {parseSizes(shoes.find(s => String(s.id) === String(logFormData.shoeId))?.size).map(sz => {
                          const currentShoe = shoes.find(s => String(s.id) === String(logFormData.shoeId));
                          const stockSize = currentShoe?.stockPerSize?.[sz] || 0;
                          return (
                            <option key={sz} value={sz} disabled={stockSize === 0 && !editingLogId}>{sz} (Sisa: {stockSize})</option>
                          );
                        })}
                      </select>
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-bold text-blue-900 mb-1">Harga Jual (Rp)</label>
                    <input 
                      type="text" 
                      value={logFormData.price ? new Intl.NumberFormat('id-ID').format(logFormData.price) : ''} 
                      onChange={(e) => { 
                        const val = e.target.value.replace(/\D/g, ''); 
                        setLogFormData({...logFormData, price: val ? Number(val) : ''}); 
                      }} 
                      className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none" 
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-blue-900 mb-1">Metode</label>
                      <select value={logFormData.payment} onChange={(e) => setLogFormData({...logFormData, payment: e.target.value})} className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none">
                        <option value="Tunai/Cash">Tunai/Cash</option><option value="Transfer MANDIRI">Transfer MANDIRI</option><option value="Transfer BCA">Transfer BCA</option><option value="QRIS">QRIS</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-blue-900 mb-1">Status</label>
                      <select value={logFormData.status || 'Lunas'} onChange={(e) => setLogFormData({...logFormData, status: e.target.value})} className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none">
                        <option value="Lunas">Lunas</option><option value="Belum Lunas">Belum Lunas</option>
                      </select>
                    </div>
                  </div>
                  <div><label className="block text-sm font-bold text-blue-900 mb-1">Catatan</label><textarea value={logFormData.note} onChange={(e) => setLogFormData({...logFormData, note: e.target.value})} className="w-full p-3.5 border border-blue-100 rounded-xl bg-slate-50 outline-none text-sm" rows="2" /></div>
                  <button onClick={handleSaveLog} className="w-full mt-4 bg-green-500 text-white font-bold py-4 rounded-xl shadow-md hover:bg-green-600 transition-colors">Simpan Catatan</button>
                </div>
              </div>
            </div>
          )}

          {/* FORM MODAL PENGELUARAN BARU */}
          {isExpenseFormOpen && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-[60] p-0 sm:p-4">
              <div className="bg-white w-full sm:max-w-md rounded-t-[2rem] sm:rounded-3xl p-6 shadow-2xl h-[90vh] sm:h-auto overflow-y-auto">
                <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 pb-2 border-b border-slate-100">
                  <h2 className="text-xl font-bold text-red-700">{editingExpenseId ? 'Edit Pengeluaran' : 'Catat Pengeluaran Baru'}</h2>
                  <button onClick={() => setIsExpenseFormOpen(false)} className="p-2 bg-slate-100 rounded-full"><X size={20} /></button>
                </div>
                <div className="space-y-4">
                  
                  <div>
                    <label className="block text-sm font-bold text-red-900 mb-1">Tanggal Keluar</label>
                    <ModernDatePicker 
                      selectedDate={expenseFormData.date} 
                      onDateChange={(d) => setExpenseFormData({...expenseFormData, date: d})} 
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-red-900 mb-1">Item / Keperluan</label>
                    <input 
                      type="text" 
                      placeholder="Cth: Beli Stok Sepatu Nike, Beli Lakban..."
                      value={expenseFormData.itemName} 
                      onChange={(e) => setExpenseFormData({...expenseFormData, itemName: e.target.value})} 
                      className="w-full p-3.5 border border-red-100 rounded-xl bg-slate-50 outline-none" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-red-900 mb-1">Kategori</label>
                    <select 
                      value={expenseFormData.category} 
                      onChange={(e) => setExpenseFormData({...expenseFormData, category: e.target.value})} 
                      className="w-full p-3.5 border border-red-100 rounded-xl bg-slate-50 outline-none"
                    >
                      <option value="Restock Barang">Restock Barang / Kulakan</option>
                      <option value="Operasional">Operasional (Ongkir, Packing, dll)</option>
                      <option value="Iklan/Promo">Iklan & Promosi</option>
                      <option value="Lainnya">Lain-lain</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-red-900 mb-1">Nominal Keluar (Rp)</label>
                    <input 
                      type="text" 
                      value={expenseFormData.amount ? new Intl.NumberFormat('id-ID').format(expenseFormData.amount) : ''} 
                      onChange={(e) => { 
                        const val = e.target.value.replace(/\D/g, ''); 
                        setExpenseFormData({...expenseFormData, amount: val ? Number(val) : ''}); 
                      }} 
                      className="w-full p-3.5 border border-red-100 rounded-xl bg-slate-50 outline-none" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-red-900 mb-1">Catatan Tambahan</label>
                    <textarea 
                      value={expenseFormData.note} 
                      onChange={(e) => setExpenseFormData({...expenseFormData, note: e.target.value})} 
                      className="w-full p-3.5 border border-red-100 rounded-xl bg-slate-50 outline-none text-sm" 
                      rows="2" 
                    />
                  </div>
                  <button onClick={handleSaveExpense} className="w-full mt-4 bg-red-600 text-white font-bold py-4 rounded-xl shadow-md hover:bg-red-700 transition-colors">Simpan Pengeluaran</button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL KONFIRMASI HAPUS */}
          {itemToDelete && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white rounded-3xl p-6 w-full max-w-[300px] shadow-xl text-center transform scale-100">
                <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                  <Trash2 size={28} className="text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-blue-950 mb-1">Yakin hapus?</h3>
                <p className="text-sm text-slate-500 mb-6">Data yang dihapus tidak bisa dikembalikan lagi.</p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setItemToDelete(null)}
                    className="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={executeDelete}
                    className="flex-1 py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-md"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* --- TAMPILAN KHUSUS CETAK PDF --- */}
        {adminTab === 'laporan' && (
          <div className="hidden print:block bg-white text-black w-full font-sans" style={{ fontFamily: 'Arial, sans-serif' }}>

            {/* ========== HALAMAN 1: RINGKASAN LAPORAN ========== */}
            <div style={{ padding: '2cm', pageBreakAfter: 'always' }}>

              {/* HEADER */}
              <div style={{ textAlign: 'center', borderBottom: '2px solid black', paddingBottom: '16px', marginBottom: '24px' }}>
                <h1 style={{ fontSize: '20px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 4px 0' }}>
                  {language === 'en' ? 'Sales & Finance Report — Toko SePaTung' : 'Laporan Penjualan & Keuangan Toko SePaTung'}
                </h1>
                <p style={{ fontSize: '12px', color: '#555', margin: 0 }}>
                  {language === 'en'
                    ? `Printed on: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`
                    : `Dicetak pada: ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`
                  }
                </p>
              </div>

              {/* RINGKASAN PERFORMA PERIODE */}
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '14px', fontWeight: '700', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '12px' }}>
                  {language === 'en'
                    ? `Performance Summary (${reportFilter === 'harian' ? 'Last 7 Days' : reportFilter === 'mingguan' ? 'Last 4 Weeks' : 'Last 6 Months'})`
                    : `Ringkasan Performa (${reportFilter === 'harian' ? '7 Hari Terakhir' : reportFilter === 'mingguan' ? '4 Minggu Terakhir' : '6 Bulan Terakhir'})`
                  }
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px' }}>
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '12px' }}>
                    <p style={{ fontSize: '10px', color: '#666', margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {language === 'en' ? 'Total Paid Revenue' : 'Total Pendapatan Lunas'}
                    </p>
                    <p style={{ fontSize: '14px', fontWeight: '700', margin: 0 }}>{formatRupiah(periodTotalRevenue)}</p>
                    <p style={{ fontSize: '9px', color: '#888', margin: '2px 0 0 0' }}>
                      {language === 'en' ? '(Period)' : '(Periode)'}
                    </p>
                  </div>
                  <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px' }}>
                    <p style={{ fontSize: '10px', color: '#666', margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {language === 'en' ? 'Total Expenses' : 'Total Pengeluaran'}
                    </p>
                    <p style={{ fontSize: '14px', fontWeight: '700', color: '#dc2626', margin: 0 }}>{formatRupiah(periodTotalExpense)}</p>
                    <p style={{ fontSize: '9px', color: '#888', margin: '2px 0 0 0' }}>
                      {language === 'en' ? '(Period)' : '(Periode)'}
                    </p>
                  </div>
                  <div style={{ background: periodNetProfit >= 0 ? '#f0fdf4' : '#fef2f2', border: `1px solid ${periodNetProfit >= 0 ? '#bbf7d0' : '#fecaca'}`, borderRadius: '8px', padding: '12px' }}>
                    <p style={{ fontSize: '10px', color: '#666', margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '700' }}>
                      {language === 'en' ? 'NET PROFIT' : 'LABA BERSIH (NET PROFIT)'}
                    </p>
                    <p style={{ fontSize: '16px', fontWeight: '900', color: periodNetProfit >= 0 ? '#16a34a' : '#dc2626', margin: 0 }}>{formatRupiah(periodNetProfit)}</p>
                    <p style={{ fontSize: '9px', color: '#888', margin: '2px 0 0 0' }}>
                      {language === 'en' ? '(Period)' : '(Periode)'}
                    </p>
                  </div>
                  <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '12px' }}>
                    <p style={{ fontSize: '10px', color: '#666', margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {language === 'en' ? 'Items Sold' : 'Barang Terjual'}
                    </p>
                    <p style={{ fontSize: '16px', fontWeight: '900', margin: 0 }}>{detailedStats.totalItems} <span style={{ fontSize: '11px', fontWeight: '400', color: '#888' }}>Pcs</span></p>
                    <p style={{ fontSize: '9px', color: '#888', margin: '2px 0 0 0' }}>
                      {language === 'en' ? '(Period)' : '(Periode)'}
                    </p>
                  </div>
                </div>
              </div>

              {/* GRAFIK PENJUALAN — representasi teks */}
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '14px', fontWeight: '700', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '12px' }}>
                  {language === 'en' ? 'Sales Chart' : 'Grafik Penjualan'}
                </h2>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '100px', padding: '0 0 20px 0', borderBottom: '2px solid #e5e7eb', position: 'relative' }}>
                  {(() => {
                    const maxR = Math.max(...chartData.map(d => d.revenue), 1);
                    return chartData.map((d, idx) => {
                      const heightPct = Math.max((d.revenue / maxR) * 80, d.revenue > 0 ? 5 : 0);
                      const isCurrent = idx === chartData.length - 1;
                      return (
                        <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                          {d.items > 0 && <span style={{ fontSize: '9px', color: '#2563eb', fontWeight: '700', marginBottom: '2px' }}>{d.items}x</span>}
                          <div style={{ width: '100%', maxWidth: '36px', backgroundColor: isCurrent ? '#3b82f6' : '#bfdbfe', height: `${heightPct}%`, borderRadius: '3px 3px 0 0', minHeight: d.revenue > 0 ? '4px' : '0' }} />
                          <span style={{ fontSize: '9px', fontWeight: isCurrent ? '700' : '400', color: isCurrent ? '#1e3a8a' : '#6b7280', marginTop: '4px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                            {language === 'en' && d.label.match(/^M(\d+)$/) ? `W${d.label.slice(1)}` : d.label}
                          </span>
                        </div>
                      );
                    });
                  })()}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                  <span style={{ fontSize: '9px', color: '#6b7280' }}>
                    {language === 'en' ? `Average / ${reportFilter === 'harian' ? 'Day' : reportFilter === 'mingguan' ? 'Week' : 'Month'}` : `Rata-rata / ${reportFilter === 'harian' ? 'Hari' : reportFilter === 'mingguan' ? 'Minggu' : 'Bulan'}`}: {formatRupiahSingkat(detailedStats.averageRevenue)}
                  </span>
                  <span style={{ fontSize: '9px', color: '#6b7280' }}>
                    {language === 'en' ? `Peak: ${language === 'en' && detailedStats.peakPeriodLabel.match(/^M(\d+)$/) ? `W${detailedStats.peakPeriodLabel.slice(1)}` : detailedStats.peakPeriodLabel}` : `Puncak: ${detailedStats.peakPeriodLabel}`} — {formatRupiah(detailedStats.peakPeriodRevenue)}
                  </span>
                </div>
              </div>

              {/* PRODUK & MEREK TERLARIS */}
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '14px', fontWeight: '700', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '12px' }}>
                  {language === 'en' ? 'Best-Selling Analysis (This Period)' : 'Produk & Merek Terlaris (Periode Ini)'}
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <p style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#555', borderBottom: '1px solid #e5e7eb', paddingBottom: '4px', marginBottom: '8px' }}>
                      {language === 'en' ? 'TOP 3 PRODUCTS' : 'TOP 3 PRODUK'}
                    </p>
                    {topProducts.length > 0 ? topProducts.map(([name, count], i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '11px' }}>
                        <span style={{ color: '#374151' }}>{i + 1}. {name}</span>
                        <span style={{ fontWeight: '700', color: '#2563eb' }}>{count}x {language === 'en' ? 'sold' : 'terjual'}</span>
                      </div>
                    )) : <p style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>{language === 'en' ? 'No data yet' : 'Belum ada data'}</p>}
                  </div>
                  <div>
                    <p style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#555', borderBottom: '1px solid #e5e7eb', paddingBottom: '4px', marginBottom: '8px' }}>
                      {language === 'en' ? 'TOP BRANDS' : 'TOP MEREK'}
                    </p>
                    {topBrands.length > 0 ? topBrands.map(([brand, count], i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '11px' }}>
                        <span style={{ color: '#374151' }}>{i + 1}. {brand}</span>
                        <span style={{ fontWeight: '700', color: '#16a34a' }}>{count}x {language === 'en' ? 'sold' : 'terjual'}</span>
                      </div>
                    )) : <p style={{ fontSize: '11px', color: '#9ca3af', fontStyle: 'italic' }}>{language === 'en' ? 'No data yet' : 'Belum ada data'}</p>}
                  </div>
                </div>
              </div>

              {/* CATATAN ADMIN & SKALA PERFORMA */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div style={{ background: insight.type === 'positive' ? '#f0fdf4' : insight.type === 'negative' ? '#fff7ed' : '#eff6ff', border: `1px solid ${insight.type === 'positive' ? '#bbf7d0' : insight.type === 'negative' ? '#fed7aa' : '#bfdbfe'}`, borderRadius: '8px', padding: '12px' }}>
                  <p style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#555', marginBottom: '6px' }}>
                    {language === 'en' ? 'Admin Notes' : 'Catatan Admin'}
                  </p>
                  <p style={{ fontSize: '11px', color: '#374151', lineHeight: '1.5', margin: 0 }}>
                    {language === 'en' ? translateDynamicUiText(insight.text) : insight.text}
                  </p>
                </div>
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '12px' }}>
                  <p style={{ fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#555', marginBottom: '6px' }}>
                    {language === 'en' ? 'Performance Scale' : 'Skala Performa'}
                  </p>
                  <p style={{ fontSize: '11px', color: '#1e3a8a', lineHeight: '1.5', margin: 0 }}>
                    {language === 'en' ? translateDynamicUiText(skalaPerformaText) : skalaPerformaText}
                  </p>
                </div>
              </div>

              {/* RINGKASAN KESELURUHAN */}
              <div style={{ borderTop: '2px solid black', paddingTop: '12px' }}>
                <h2 style={{ fontSize: '13px', fontWeight: '700', marginBottom: '8px' }}>
                  {language === 'en' ? 'Overall Financial Summary' : 'Ringkasan Keuangan Keseluruhan'}
                </h2>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div>
                    <span style={{ fontSize: '10px', color: '#666' }}>{language === 'en' ? 'Total Paid Revenue (All Time)' : 'Total Pendapatan Lunas Keseluruhan'}:</span>
                    <span style={{ fontWeight: '700', marginLeft: '6px', fontSize: '12px' }}>{formatRupiah(totalLunas)}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '10px', color: '#666' }}>{language === 'en' ? 'Total Expenses (All Time)' : 'Total Pengeluaran Keseluruhan'}:</span>
                    <span style={{ fontWeight: '700', marginLeft: '6px', color: '#dc2626', fontSize: '12px' }}>{formatRupiah(totalPengeluaranKeseluruhan)}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '10px', color: '#666', fontWeight: '700' }}>{language === 'en' ? 'NET PROFIT' : 'LABA BERSIH'}:</span>
                    <span style={{ fontWeight: '900', marginLeft: '6px', color: labaBersihKeseluruhan >= 0 ? '#16a34a' : '#dc2626', fontSize: '14px' }}>{formatRupiah(labaBersihKeseluruhan)}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* ========== HALAMAN 2: RINCIAN BUKU KAS ========== */}
            <div style={{ padding: '2cm', pageBreakBefore: 'always' }}>

              {/* SUB-HEADER HALAMAN 2 */}
              <div style={{ textAlign: 'center', borderBottom: '2px solid black', paddingBottom: '10px', marginBottom: '20px' }}>
                <h1 style={{ fontSize: '16px', fontWeight: '900', textTransform: 'uppercase', margin: '0 0 2px 0' }}>
                  {language === 'en' ? 'Cash Book Details — Toko SePaTung' : 'Rincian Buku Kas — Toko SePaTung'}
                </h1>
                <p style={{ fontSize: '11px', color: '#555', margin: 0 }}>
                  {language === 'en'
                    ? `Printed on: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`
                    : `Dicetak pada: ${new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`
                  }
                </p>
              </div>

              {/* TABEL PENDAPATAN */}
              <div style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '14px', fontWeight: '700', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '10px' }}>
                  {language === 'en' ? 'Income Cash Book Details' : 'Rincian Buku Kas Pendapatan'}
                </h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#dcfce7' }}>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center', width: '36px' }}>No</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'left', width: '80px' }}>{language === 'en' ? 'Date' : 'Tanggal'}</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'left' }}>{language === 'en' ? 'Buyer' : 'Pembeli'}</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'left' }}>{language === 'en' ? 'Item' : 'Barang'}</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center', width: '90px' }}>{language === 'en' ? 'Method' : 'Metode'}</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center', width: '70px' }}>{language === 'en' ? 'Status' : 'Status'}</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'right', width: '100px' }}>{language === 'en' ? 'Amount' : 'Nominal'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...salesLogs].sort((a, b) => new Date(a.date) - new Date(b.date)).map((log, index) => {
                      const purchasedShoe = shoes.find(s => String(s.id) === String(log.shoeId)) || { name: language === 'en' ? 'Shoe (Deleted)' : 'Sepatu (Dihapus)' };
                      return (
                        <tr key={log.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                          <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center' }}>{index + 1}</td>
                          <td style={{ border: '1px solid #374151', padding: '6px 8px' }}>
                            {language === 'en'
                              ? new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                              : new Date(log.date).toLocaleDateString('id-ID')
                            }
                          </td>
                          <td style={{ border: '1px solid #374151', padding: '6px 8px' }}>{log.buyer}</td>
                          <td style={{ border: '1px solid #374151', padding: '6px 8px' }}>{purchasedShoe.name}</td>
                          <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center' }}>{log.payment}</td>
                          <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center', fontWeight: '600' }}>
                            {log.status === 'Belum Lunas' ? (language === 'en' ? 'Unpaid' : 'Belum Lunas') : (language === 'en' ? 'Paid' : 'Lunas')}
                          </td>
                          <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'right' }}>{formatRupiah(log.price)}</td>
                        </tr>
                      );
                    })}
                    <tr style={{ backgroundColor: '#f0fdf4', fontWeight: '700' }}>
                      <td colSpan={6} style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'right', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.5px' }}>
                        {language === 'en' ? 'TOTAL PAID REVENUE (ALL TIME)' : 'TOTAL PENDAPATAN LUNAS KESELURUHAN'}
                      </td>
                      <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'right', color: '#16a34a' }}>{formatRupiah(totalLunas)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* TABEL PENGELUARAN */}
              <div>
                <h2 style={{ fontSize: '14px', fontWeight: '700', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '10px' }}>
                  {language === 'en' ? 'Expense Cash Book Details' : 'Rincian Buku Kas Pengeluaran'}
                </h2>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#fee2e2' }}>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center', width: '36px' }}>No</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'left', width: '80px' }}>{language === 'en' ? 'Date' : 'Tanggal'}</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'left' }}>{language === 'en' ? 'Item / Need' : 'Item / Keperluan'}</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center', width: '100px' }}>{language === 'en' ? 'Category' : 'Kategori'}</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'left' }}>{language === 'en' ? 'Additional Notes' : 'Catatan Tambahan'}</th>
                      <th style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'right', width: '100px' }}>{language === 'en' ? 'Amount' : 'Nominal'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...expenses].sort((a, b) => new Date(a.date) - new Date(b.date)).map((exp, index) => (
                      <tr key={exp.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center' }}>{index + 1}</td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px' }}>
                          {language === 'en'
                            ? new Date(exp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                            : new Date(exp.date).toLocaleDateString('id-ID')
                          }
                        </td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', fontWeight: '600' }}>{exp.itemName}</td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center' }}>{exp.category}</td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px' }}>{exp.note || '-'}</td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'right', color: '#dc2626' }}>{formatRupiah(exp.amount)}</td>
                      </tr>
                    ))}
                    <tr style={{ backgroundColor: '#fef2f2', fontWeight: '700' }}>
                      <td colSpan={5} style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'right', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.5px' }}>
                        {language === 'en' ? 'TOTAL EXPENSES (ALL TIME)' : 'TOTAL PENGELUARAN KESELURUHAN'}
                      </td>
                      <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'right', color: '#dc2626' }}>{formatRupiah(totalPengeluaranKeseluruhan)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <div className={`min-h-screen bg-slate-50 font-sans selection:bg-blue-200 print:bg-white ${isDarkMode ? 'app-dark' : ''}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap');
        body { font-family: 'Montserrat', sans-serif !important; }

        .app-dark {
          background: #0f172a !important;
          color: #e2e8f0 !important;
        }

        .app-dark [class*="bg-white"] {
          background-color: #1e293b !important;
        }

        .app-dark [class*="bg-slate-50"],
        .app-dark [class*="bg-slate-100"],
        .app-dark [class*="bg-slate-200"],
        .app-dark [class*="bg-blue-50"],
        .app-dark [class*="bg-blue-100"],
        .app-dark [class*="bg-red-50"],
        .app-dark [class*="bg-red-100"],
        .app-dark [class*="bg-green-50"],
        .app-dark [class*="bg-green-100"],
        .app-dark [class*="bg-orange-50"],
        .app-dark [class*="bg-orange-100"] {
          background-color: #172033 !important;
        }

        .app-dark [class*="border-slate"],
        .app-dark [class*="border-blue"],
        .app-dark [class*="border-red"],
        .app-dark [class*="border-green"],
        .app-dark [class*="border-orange"] {
          border-color: #334155 !important;
        }

        .app-dark [class*="text-blue-950"],
        .app-dark [class*="text-blue-900"],
        .app-dark [class*="text-slate-900"],
        .app-dark [class*="text-slate-800"],
        .app-dark [class*="text-red-900"] {
          color: #f8fafc !important;
        }

        .app-dark [class*="text-blue-800"],
        .app-dark [class*="text-blue-700"],
        .app-dark [class*="text-blue-600"] {
          color: #93c5fd !important;
        }

        .app-dark [class*="text-slate-700"],
        .app-dark [class*="text-slate-600"],
        .app-dark [class*="text-slate-500"],
        .app-dark [class*="text-slate-400"],
        .app-dark [class*="text-gray-600"],
        .app-dark [class*="text-gray-500"] {
          color: #cbd5e1 !important;
        }

        .app-dark input,
        .app-dark select,
        .app-dark textarea {
          background-color: #0f172a !important;
          border-color: #334155 !important;
          color: #f8fafc !important;
        }

        .app-dark input::placeholder,
        .app-dark textarea::placeholder {
          color: #64748b !important;
        }

        .app-dark [class*="shadow"] {
          box-shadow: 0 14px 35px -24px rgba(0, 0, 0, 0.9) !important;
        }

        .app-dark [data-no-translate] button {
          background-color: rgba(30, 41, 59, 0.96) !important;
          border-color: #334155 !important;
          color: #e0f2fe !important;
        }
        
        @media print {
          body { background-color: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { margin: 1cm; }
        }
      `}</style>
      
      <ThemeLanguageControls />
      {view === 'customer' ? <CustomerView /> : view === 'news' ? <CustomerNewsView /> : <AdminView />}
      
      <div className="print:hidden">
        <Sidebar />
      </div>
    </div>
  );
}