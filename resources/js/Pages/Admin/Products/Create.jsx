// resources/js/Pages/Admin/Products/Create.jsx

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';

export default function ProductsCreate({ auth, categories }) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        sku: '',
        description: '',
        image: null,
        category_id: '',
        price: '',
        cost_price: '',
        profit_margin: '',
        quantity: '',
        min_stock: '',
        is_active: true,
        warranty: 0,
        warranty_days: 0,
        warranty_months: 0,
        warranty_years: 0,
        lot_number: '',
        expiry_date: '',
    });

    const [imagePreview, setImagePreview] = useState(null);
    const [isGeneratingLot, setIsGeneratingLot] = useState(false);
    const [excelFile, setExcelFile] = useState(null);
    const [excelFileName, setExcelFileName] = useState('');
    const [uploadedImages, setUploadedImages] = useState([]);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [previewPage, setPreviewPage] = useState(1);
    const excelInputRef = useRef(null);

    // Auto-generate lot number on mount if lot_number is empty
    useEffect(() => {
        if (!data.lot_number) {
            generateLotNumber();
        }
    }, []);

    const generateLotNumber = async () => {
        setIsGeneratingLot(true);
        try {
            // For new products, use 'new' as product_id to get per-product lot numbering
            const response = await fetch('/api/next-lot-number?product_id=new');
            const result = await response.json();
            if (result.lot_number) {
                setData('lot_number', result.lot_number);
            }
        } catch (error) {
            console.error('Failed to generate lot number:', error);
        } finally {
            setIsGeneratingLot(false);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.products.store'), {
            forceFormData: true,
        });
    };

    const submitExcelImport = (file = excelFile) => {
        if (!file) {
            return;
        }

        const formData = new FormData();
        formData.append('excel_file', file);

        router.post(route('admin.products.store'), formData, {
            forceFormData: true,
            onSuccess: () => {
                setExcelFile(null);
                setExcelFileName('');
            },
        });
    };

    const handleExcelFileChange = (e) => {
        const file = e.target.files?.[0] || null;
        if (!file) {
            return;
        }
        setExcelFile(file);
        setExcelFileName(file.name);
        submitExcelImport(file);
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) {
            setUploadedImages([]);
            setImagePreview(null);
            setData('image', null);
            return;
        }

        const previews = files.map((file) => ({
            file,
            preview: URL.createObjectURL(file),
        }));

        setUploadedImages(previews);
        setActiveImageIndex(0);
        setData('image', files[0]);
        setImagePreview(previews[0]?.preview || null);
    };

    const formatCurrency = (amount) => {
        if (!amount) return '฿0.00';
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB'
        }).format(amount);
    };

    const calculateTotalValue = () => {
        const price = parseFloat(data.price) || 0;
        const quantity = parseInt(data.quantity) || 0;
        return price * quantity;
    };

    const profitPercent = (() => {
        const cost = parseFloat(data.cost_price) || 0;
        const price = parseFloat(data.price) || 0;
        if (!cost || cost <= 0) return 0;
        return ((price - cost) / cost) * 100;
    })();

    useEffect(() => {
        setPreviewPage(1);
    }, [data.name, data.sku, data.price, uploadedImages.length]);

    const hasAnyProductInput = Boolean(data.name || data.sku || data.price || data.category_id || data.description || uploadedImages.length);

    const previewItems = hasAnyProductInput
        ? Array.from({ length: 1 }, () => ({
            name: data.name || 'สินค้า',
            sku: data.sku || 'SKU-001',
            price: parseFloat(data.price) || 0,
            image: uploadedImages[0]?.preview || null,
            missing: !uploadedImages[0]?.preview,
        }))
        : [];

    const previewPageSize = 5;
    const totalPreviewPages = Math.max(1, Math.ceil(previewItems.length / previewPageSize));
    const visiblePreviewItems = previewItems.slice((previewPage - 1) * previewPageSize, previewPage * previewPageSize);

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="สร้างสินค้าใหม่" />

            <div className="min-h-screen bg-slate-50 p-6">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">สร้างสินค้าใหม่</h1>
                                <p className="mt-2 text-gray-600">เพิ่มสินค้าใหม่ด้วยฟอร์มที่จัดเตรียมไว้สำหรับการนำเข้า Excel และแสดงตัวอย่างสินค้า</p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={() => excelInputRef.current?.click()}
                                    className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                                >
                                    นำเข้าจาก Excel
                                </button>
                                <Link
                                    href={route('admin.products.index')}
                                    className="rounded-lg bg-gray-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700"
                                >
                                    กลับไปรายการสินค้า
                                </Link>
                            </div>
                        </div>

                        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800 md:flex-row md:items-center md:justify-between">
                            <span>อัปโหลดไฟล์ Excel หรือ CSV และระบบจะอ่านข้อมูลให้โดยอัตโนมัติ</span>
                            <input
                                ref={excelInputRef}
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={handleExcelFileChange}
                                className="hidden"
                            />
                            {excelFileName && <span className="font-medium text-green-700">ไฟล์ที่เลือก: {excelFileName}</span>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.45fr_0.85fr]">
                        <div className="space-y-6">
                            <form onSubmit={submit} className="space-y-6">
                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                                <div className="mb-6 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-900">ข้อมูลสินค้า</h2>
                                        <p className="mt-1 text-sm text-gray-600">กรอกข้อมูลสินค้าพร้อมหมวดหมู่ รหัสสินค้า และคำอธิบายย่อ</p>
                                    </div>
                                </div>

                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                        <div>
                                            <label htmlFor="name" className="mb-2 block text-sm font-medium text-gray-700">
                                                ชื่อสินค้า <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                id="name"
                                                type="text"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                placeholder="กรอกชื่อสินค้า"
                                                required
                                            />
                                            {errors.name && <div className="mt-1 text-sm text-red-600">{errors.name}</div>}
                                        </div>

                                        <div>
                                            <label htmlFor="category_id" className="mb-2 block text-sm font-medium text-gray-700">
                                                หมวดหมู่สินค้า <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                id="category_id"
                                                value={data.category_id}
                                                onChange={async (e) => {
                                                    const categoryId = e.target.value;
                                                    setData('category_id', categoryId);
                                                    if (categoryId) {
                                                        const selectedCategory = categories.find((cat) => cat.id == categoryId);
                                                        if (selectedCategory && selectedCategory.categories_sku) {
                                                            try {
                                                                const response = await fetch(`/admin/products/next-sku?prefix=${encodeURIComponent(selectedCategory.categories_sku)}`);
                                                                const result = await response.json();
                                                                if (result.sku) {
                                                                    setData('sku', result.sku);
                                                                }
                                                            } catch (error) {
                                                                console.error('Error fetching next SKU:', error);
                                                                setData('sku', selectedCategory.categories_sku);
                                                            }
                                                        }
                                                    }
                                                }}
                                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                required
                                            >
                                                <option value="">เลือกหมวดหมู่สินค้า</option>
                                                {categories.map((category) => (
                                                    <option key={category.id} value={category.id}>
                                                        {category.name} {category.categories_sku && `(${category.categories_sku})`}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.category_id && <div className="mt-1 text-sm text-red-600">{errors.category_id}</div>}
                                        </div>

                                        <div>
                                            <label htmlFor="sku" className="mb-2 block text-sm font-medium text-gray-700">
                                                รหัสสินค้า (SKU) <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                id="sku"
                                                type="text"
                                                value={data.sku}
                                                onChange={(e) => setData('sku', e.target.value)}
                                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                placeholder="กรอกรหัสสินค้า"
                                                required
                                            />
                                            {errors.sku && <div className="mt-1 text-sm text-red-600">{errors.sku}</div>}
                                        </div>

                                        <div>
                                            <label htmlFor="description" className="mb-2 block text-sm font-medium text-gray-700">
                                                คำอธิบายย่อ
                                            </label>
                                            <textarea
                                                id="description"
                                                rows="4"
                                                value={data.description}
                                                onChange={(e) => setData('description', e.target.value)}
                                                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                                placeholder="อธิบายสั้น ๆ ของสินค้า"
                                            />
                                            {errors.description && <div className="mt-1 text-sm text-red-600">{errors.description}</div>}
                                        </div>
                                    </div>
                            </div>

                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                                <h2 className="text-xl font-semibold text-gray-900">สต๊อกและการกำหนดราคา</h2>
                                <p className="mt-1 text-sm text-gray-600">กำหนดต้นทุน ราคาขาย จำนวนเริ่มต้น และจำนวนขั้นต่ำแจ้งเตือน</p>

                                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <label htmlFor="cost_price" className="mb-2 block text-sm font-medium text-gray-700">ต้นทุน</label>
                                        <input
                                            id="cost_price"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.cost_price || ''}
                                            onChange={(e) => setData('cost_price', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="price" className="mb-2 block text-sm font-medium text-gray-700">ราคาขาย</label>
                                        <input
                                            id="price"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.price}
                                            onChange={(e) => setData('price', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="profit_margin" className="mb-2 block text-sm font-medium text-gray-700">กำไรคาดการณ์ (%)</label>
                                        <input
                                            id="profit_margin"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={data.profit_margin || ''}
                                            onChange={(e) => {
                                                const margin = parseFloat(e.target.value) || 0;
                                                const cost = parseFloat(data.cost_price) || 0;
                                                setData('profit_margin', e.target.value);
                                                if (cost > 0 && margin >= 0) {
                                                    setData('price', (cost * (1 + margin / 100)).toFixed(2));
                                                }
                                            }}
                                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="quantity" className="mb-2 block text-sm font-medium text-gray-700">จำนวนเริ่มต้น</label>
                                        <input
                                            id="quantity"
                                            type="number"
                                            min="0"
                                            value={data.quantity}
                                            onChange={(e) => setData('quantity', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                            placeholder="0"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="min_stock" className="mb-2 block text-sm font-medium text-gray-700">ขั้นต่ำแจ้งเตือน</label>
                                        <input
                                            id="min_stock"
                                            type="number"
                                            min="0"
                                            value={data.min_stock}
                                            onChange={(e) => setData('min_stock', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-slate-50 p-4">
                                        <div>
                                            <p className="font-medium text-gray-900">เปิดใช้งานทันที</p>
                                            <p className="text-sm text-gray-500">สินค้าจะปรากฏในระบบทันที</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setData('is_active', !data.is_active)}
                                            className={`relative inline-flex h-7 w-14 items-center rounded-full transition ${data.is_active ? 'bg-green-600' : 'bg-gray-300'}`}
                                        >
                                            <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${data.is_active ? 'translate-x-8' : 'translate-x-1'}`} />
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                                    <div className="flex items-center justify-between text-sm font-medium text-emerald-800">
                                        <span>สถานะกำไร</span>
                                        <span>{profitPercent >= 0 ? `${profitPercent.toFixed(1)}%` : 'ต่ำกว่า 0%'}</span>
                                    </div>
                                    <div className="mt-2 h-2.5 rounded-full bg-emerald-200">
                                        <div className="h-2.5 rounded-full bg-emerald-600" style={{ width: `${Math.min(100, Math.max(0, profitPercent))}%` }} />
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                                <h2 className="text-xl font-semibold text-gray-900">LOT / BATCH INFO</h2>
                                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <label htmlFor="lot_number" className="mb-2 block text-sm font-medium text-gray-700">หมายเลข LOT</label>
                                        <input
                                            id="lot_number"
                                            type="text"
                                            value={data.lot_number}
                                            onChange={(e) => setData('lot_number', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                            placeholder="เช่น LOT001"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="expiry_date" className="mb-2 block text-sm font-medium text-gray-700">วันหมดอายุ</label>
                                        <input
                                            id="expiry_date"
                                            type="date"
                                            value={data.expiry_date}
                                            onChange={(e) => setData('expiry_date', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                <div className="mt-6 rounded-xl border border-yellow-200 bg-yellow-50 p-4">
                                    <p className="text-sm font-medium text-yellow-900">การรับประกัน</p>
                                    <div className="mt-3 flex flex-wrap gap-4">
                                        <label className="flex items-center gap-2 text-sm text-gray-700">
                                            <input type="radio" name="warranty" value="0" checked={data.warranty == 0} onChange={(e) => setData('warranty', parseInt(e.target.value))} />
                                            ไม่มีการรับประกัน
                                        </label>
                                        <label className="flex items-center gap-2 text-sm text-gray-700">
                                            <input type="radio" name="warranty" value="1" checked={data.warranty == 1} onChange={(e) => setData('warranty', parseInt(e.target.value))} />
                                            มีการรับประกัน
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                                <h2 className="text-xl font-semibold text-gray-900">รูปภาพสินค้า</h2>
                                <p className="mt-1 text-sm text-gray-600">รองรับอัปโหลดหลายรูปและแสดงตัวอย่างแบบสไลด์</p>

                                <div className="mt-6 rounded-2xl border border-dashed border-gray-300 p-6 text-center">
                                    <input
                                        id="image"
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleImageChange}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-white hover:file:bg-blue-700"
                                    />
                                    <p className="mt-3 text-sm text-gray-500">รองรับหลายภาพ และจะแสดงตัวอย่างตามลำดับ หากมีมากกว่า 5 รูปจะเลื่อนดูได้</p>
                                </div>

                                {uploadedImages.length > 0 && (
                                    <div className="mt-6">
                                        <div className="mb-3 flex items-center justify-between">
                                            <p className="text-sm font-medium text-gray-700">ตัวอย่างรูปภาพ ({activeImageIndex + 1}/{uploadedImages.length})</p>
                                            {uploadedImages.length > 5 && (
                                                <div className="flex gap-2">
                                                    <button type="button" onClick={() => setActiveImageIndex((prev) => Math.max(0, prev - 1))} className="rounded-md border px-2 py-1 text-sm">ก่อนหน้า</button>
                                                    <button type="button" onClick={() => setActiveImageIndex((prev) => Math.min(uploadedImages.length - 1, prev + 1))} className="rounded-md border px-2 py-1 text-sm">ถัดไป</button>
                                                </div>
                                            )}
                                        </div>
                                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                            {uploadedImages.slice(activeImageIndex, activeImageIndex + 5).map((image, index) => (
                                                <div key={`${image.file.name}-${index}`} className="overflow-hidden rounded-xl border border-gray-200">
                                                    <img src={image.preview} alt={`Preview ${index + 1}`} className="h-28 w-full object-cover" />
                                                    <div className="p-2 text-xs text-gray-500">{image.file.name}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <Link href={route('admin.products.index')} className="rounded-lg bg-gray-300 px-6 py-2.5 font-medium text-gray-800 transition hover:bg-gray-400">
                                    ยกเลิก
                                </Link>
                                <button type="submit" disabled={processing} className="rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50">
                                    {processing ? 'กำลังสร้าง...' : 'สร้างสินค้า'}
                                </button>
                            </div>
                            </form>
                        </div>

                        <div className="space-y-6">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-700 shadow-sm">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-semibold text-slate-900">ตัวอย่างสินค้าทั้งหมด</h2>
                                        <p className="mt-1 text-sm text-slate-600">แสดงตัวอย่างสินค้าแบบแบ่งหน้า 5 รายการต่อหน้า พร้อมแสดงสถานะภาพที่ขาดหาย</p>
                                    </div>
                                    <div className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">
                                        หน้า {previewPage}/{totalPreviewPages}
                                    </div>
                                </div>

                                <div className="mt-5 space-y-3">
                                    {hasAnyProductInput ? (
                                        visiblePreviewItems.map((item, index) => (
                                            <div key={`${item.sku}-${index}`} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
                                                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center bg-slate-100 px-1 text-[10px] font-semibold leading-tight text-slate-500">
                                                            MISSING IMAGE
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                                                        {item.missing ? (
                                                            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                                                                MISSING IMAGE
                                                            </span>
                                                        ) : (
                                                            <span className="text-emerald-500">✓</span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-slate-500">SKU: {item.sku}</p>
                                                    <p className="text-sm font-semibold text-slate-900">{formatCurrency(item.price)}</p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                                            จะเริ่มแสดงตัวอย่างสินค้าเมื่อคุณกรอกข้อมูลสินค้า หรืออัปโหลดรูปภาพแล้ว
                                        </div>
                                    )}
                                </div>

                                {hasAnyProductInput && (
                                    <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setPreviewPage((prev) => Math.max(1, prev - 1))}
                                            disabled={previewPage === 1}
                                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            ก่อนหน้า
                                        </button>
                                        <div className="flex items-center gap-2">
                                            {Array.from({ length: totalPreviewPages }, (_, index) => (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    onClick={() => setPreviewPage(index + 1)}
                                                    className={`h-8 w-8 rounded-full text-sm font-medium transition ${previewPage === index + 1 ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                                >
                                                    {index + 1}
                                                </button>
                                            ))}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setPreviewPage((prev) => Math.min(totalPreviewPages, prev + 1))}
                                            disabled={previewPage === totalPreviewPages}
                                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            ถัดไป
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}