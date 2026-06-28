import { useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    ComposedChart, Line, Cell
} from 'recharts';

export default function DashboardCharts({ productsWithEoq, formatCurrency, formatNumber }) {
    // ============ ข้อมูลกราฟ 1: Stock vs Reorder Point ============
    const stockVsReorderData = useMemo(() => {
        return productsWithEoq.data.slice(0, 10).map(product => ({
            sku: product.sku,
            name: product.name,
            'สต็อกปัจจุบัน': product.quantity || 0,
            'จุดสั่งซื้อ': product.eoq_calculation?.reorder_point || 0,
        }));
    }, [productsWithEoq]);

    // ============ ข้อมูลกราฟ 2: Top 5 EOQ Value ============
    const topEoqData = useMemo(() => {
        return productsWithEoq.data
            .filter(p => p.eoq_calculation)
            .map(p => ({
                ...p,
                eoqValue: p.eoq_calculation.total_cost || 0
            }))
            .sort((a, b) => b.eoqValue - a.eoqValue)
            .slice(0, 5)
            .map(product => ({
                sku: product.sku,
                name: product.name,
                value: Math.round(product.eoqValue),
                eoq: product.eoq_calculation.eoq,
            }));
    }, [productsWithEoq]);

    // ============ ข้อมูลกราฟ 3: ABC Analysis (Pareto Chart) ============
    const abcAnalysisData = useMemo(() => {
        // คำนวณมูลค่ารวมต่อสินค้า
        const productsWithValue = productsWithEoq.data
            .filter(p => p.eoq_calculation && p.quantity > 0)
            .map(p => {
                const annualDemand = p.eoq_calculation.annual_demand || 0;
                const unitCost = p.eoq_calculation.unit_cost || 0;
                const totalValue = annualDemand * unitCost;
                return {
                    ...p,
                    totalValue: totalValue
                };
            })
            .sort((a, b) => b.totalValue - a.totalValue);

        const totalValue = productsWithValue.reduce((sum, p) => sum + p.totalValue, 0);
        let cumulativeValue = 0;
        let cumulativePercent = 0;

        return productsWithValue.slice(0, 15).map(product => {
            cumulativeValue += product.totalValue;
            cumulativePercent = totalValue > 0 ? (cumulativeValue / totalValue) * 100 : 0;
            
            let category = 'C';
            if (cumulativePercent <= 80) category = 'A';
            else if (cumulativePercent <= 95) category = 'B';

            return {
                sku: product.sku,
                name: product.name,
                value: Math.round(product.totalValue),
                cumulative: Math.round(cumulativePercent),
                category: category,
                quantity: product.quantity,
                price: product.price
            };
        });
    }, [productsWithEoq]);

    const CATEGORY_COLORS = {
        'A': '#3b82f6',  // Blue - High value
        'B': '#10b981',  // Green - Medium value
        'C': '#f59e0b'   // Amber - Low value
    };

    return (
        <>
            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Chart 1: Stock vs Reorder Point */}
                {stockVsReorderData.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-900">สินค้าขายดี 10 อันดับแรก</h3>
                            <p className="text-sm text-gray-600 mt-1">10 สินค้าแรก - สต็อกปัจจุบันเทียบจุดสั่งซื้อ (Reorder Point)</p>
                        </div>
                        <div className="p-6">
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={stockVsReorderData}>f
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis dataKey="sku" angle={-45} textAnchor="end" height={80} tick={{ fontSize: 12 }} />
                                    <YAxis tick={{ fontSize: 12 }} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                        formatter={(value) => formatNumber(value)}
                                        labelFormatter={(label, payload) => {
                                            if (payload && payload.length > 0) {
                                                return payload[0].payload.name;
                                            }
                                            return label;
                                        }}
                                    />
                                    <Legend />
                                    <Bar dataKey="สต็อกปัจจุบัน" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                                    <Bar dataKey="จุดสั่งซื้อ" fill="#ef4444" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Chart 2: Top 5 EOQ Value */}
                {topEoqData.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-900">Top 5 มูลค่า EOQ</h3>
                            <p className="text-sm text-gray-600 mt-1">สินค้ากลุ่มที่มีมูลค่าการสั่งซื้อสูงสุด</p>
                        </div>
                        <div className="p-6">
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={topEoqData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                    <XAxis type="number" tick={{ fontSize: 12 }} />
                                    <YAxis dataKey="sku" type="category" width={150} tick={{ fontSize: 11 }} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                        formatter={(value) => formatCurrency(value)}
                                        labelFormatter={(label, payload) => {
                                            if (payload && payload.length > 0) {
                                                return payload[0].payload.name;
                                            }
                                            return label;
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>

            {/* Chart 3: ABC Analysis - Full Width */}
            {abcAnalysisData.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900">วิเคราะห์ ABC (Pareto Analysis)</h3>
                        <p className="text-sm text-gray-600 mt-1">จำแนกสินค้าตามมูลค่ารวม - A (80%), B (80-95%), C (95%+)</p>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4 mb-6">
                            <div className="flex items-center space-x-4 flex-wrap gap-4">
                                <div className="flex items-center space-x-2">
                                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#3b82f6' }}></div>
                                    <span className="text-sm text-gray-700"><strong>A</strong> - สินค้ากลุ่มสำคัญ (80%)</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#10b981' }}></div>
                                    <span className="text-sm text-gray-700"><strong>B</strong> - สินค้ากลุ่มปานกลาง (80-95%)</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f59e0b' }}></div>
                                    <span className="text-sm text-gray-700"><strong>C</strong> - สินค้ากลุ่มต่ำ (95%+)</span>
                                </div>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={350}>
                            <ComposedChart data={abcAnalysisData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="sku" angle={-45} textAnchor="end" height={80} tick={{ fontSize: 12 }} />
                                <YAxis yAxisId="left" label={{ value: 'มูลค่า (บาท)', angle: -90, position: 'insideLeft' }} tick={{ fontSize: 12 }} />
                                <YAxis yAxisId="right" orientation="right" label={{ value: 'สะสม (%)', angle: 90, position: 'insideRight' }} tick={{ fontSize: 12 }} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                                    formatter={(value, name) => {
                                        if (name === 'มูลค่า') return formatCurrency(value);
                                        return value + '%';
                                    }}
                                    labelFormatter={(label, payload) => {
                                        if (payload && payload.length > 0) {
                                            return payload[0].payload.name;
                                        }
                                        return label;
                                    }}
                                />
                                <Bar yAxisId="left" dataKey="value" name="มูลค่า" radius={[8, 8, 0, 0]}>
                                    {abcAnalysisData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.category]} />
                                    ))}
                                </Bar>
                                <Line yAxisId="right" type="monotone" dataKey="cumulative" name="สะสม" stroke="#ef4444" strokeWidth={3} dot={{ fill: '#ef4444', r: 5 }} />
                            </ComposedChart>
                        </ResponsiveContainer>
                        
                        {/* ABC Stats */}
                        <div className="grid grid-cols-3 gap-4 mt-6">
                            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                <p className="text-sm text-blue-600 font-medium">กลุ่ม A</p>
                                <p className="text-lg font-bold text-blue-900">
                                    {abcAnalysisData.filter(d => d.category === 'A').length} รายการ
                                </p>
                                <p className="text-xs text-blue-600 mt-1">มูลค่า: {formatCurrency(abcAnalysisData.filter(d => d.category === 'A').reduce((sum, d) => sum + d.value, 0))}</p>
                            </div>
                            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                                <p className="text-sm text-green-600 font-medium">กลุ่ม B</p>
                                <p className="text-lg font-bold text-green-900">
                                    {abcAnalysisData.filter(d => d.category === 'B').length} รายการ
                                </p>
                                <p className="text-xs text-green-600 mt-1">มูลค่า: {formatCurrency(abcAnalysisData.filter(d => d.category === 'B').reduce((sum, d) => sum + d.value, 0))}</p>
                            </div>
                            <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                                <p className="text-sm text-amber-600 font-medium">กลุ่ม C</p>
                                <p className="text-lg font-bold text-amber-900">
                                    {abcAnalysisData.filter(d => d.category === 'C').length} รายการ
                                </p>
                                <p className="text-xs text-amber-600 mt-1">มูลค่า: {formatCurrency(abcAnalysisData.filter(d => d.category === 'C').reduce((sum, d) => sum + d.value, 0))}</p>
                            </div>
                        </div>

                        {/* Insights & Recommendations */}
                        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
                                <h4 className="text-sm font-bold text-blue-900 mb-2">✅ กลุ่ม A - สินค้าสำคัญ (ดีคือมี)</h4>
                                <ul className="text-xs text-blue-700 space-y-1">
                                    <li>✓ ตรวจสต็อกทุกวัน</li>
                                    <li>✓ เก็บในสถานที่ดี</li>
                                    <li>✓ ลดการสูญเสีย</li>
                                    <li>✓ ซื้อในปริมาณที่เหมาะ (EOQ)</li>
                                </ul>
                            </div>
                            <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                                <h4 className="text-sm font-bold text-green-900 mb-2">📋 กลุ่ม B - สินค้าปานกลาง</h4>
                                <ul className="text-xs text-green-700 space-y-1">
                                    <li>• ตรวจสต็อกสัปดาห์ละ 1-2 ครั้ง</li>
                                    <li>• จัดการปกติตามขั้นตอน</li>
                                    <li>• ติดตามเทรนด์การขาย</li>
                                    <li>• ปรับสต็อกตามฤดูกาล</li>
                                </ul>
                            </div>
                            <div className="bg-amber-50 rounded-lg p-4 border-l-4 border-amber-500">
                                <h4 className="text-sm font-bold text-amber-900 mb-2">⚠️ กลุ่ม C - สินค้าต่ำ</h4>
                                <ul className="text-xs text-amber-700 space-y-1">
                                    <li>• ตรวจสต็อกเดือนละ 1 ครั้ง</li>
                                    <li>• จัดการแบบเบา ๆ</li>
                                    <li>• ไม่ต้องจัดเก็บพิเศษ</li>
                                    <li>• พิจารณาลบหรือหยุดขาย</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
