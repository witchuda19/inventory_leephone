//import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

export default function AdminDashboard() {
    const [selectedPeriod, setSelectedPeriod] = useState('7days');

    // Sample data - ในระบบจริงจะมาจาก props
    const stats = {
        totalProducts: 1250,
        totalCategories: 45,
        lowStockProducts: 23,
        outOfStockProducts: 8,
        totalUsers: 12,
        totalInventoryValue: 2456789
    };

    const quickStats = {
        todayMovements: 45,
        newProductsThisMonth: 28,
        usersOnline: 5,
        lastUpdated: new Date().toISOString()
    };

    // Sample chart data
    const stockMovementData = [
        { date: '2024-01-15', in: 120, out: 80, adjustment: 10 },
        { date: '2024-01-16', in: 95, out: 110, adjustment: 5 },
        { date: '2024-01-17', in: 150, out: 75, adjustment: 8 },
        { date: '2024-01-18', in: 88, out: 120, adjustment: 12 },
        { date: '2024-01-19', in: 200, out: 90, adjustment: 6 },
        { date: '2024-01-20', in: 175, out: 135, adjustment: 15 },
        { date: '2024-01-21', in: 165, out: 95, adjustment: 9 }
    ];

    const categoryDistribution = [
        { name: 'อิเล็กทรอนิกส์', value: 350, color: '#3b82f6' },
        { name: 'เครื่องใช้ไฟฟ้า', value: 280, color: '#10b981' },
        { name: 'เสื้อผ้า', value: 220, color: '#f59e0b' },
        { name: 'อาหาร', value: 180, color: '#ef4444' },
        { name: 'หนังสือ', value: 120, color: '#8b5cf6' },
        { name: 'อื่นๆ', value: 100, color: '#6b7280' }
    ];

    const topMovingProducts = [
        { name: 'iPhone 15 Pro', movement: 85, category: 'อิเล็กทรอนิกส์' },
        { name: 'Samsung TV 55"', movement: 72, category: 'เครื่องใช้ไฟฟ้า' },
        { name: 'Nike Air Max', movement: 68, category: 'เสื้อผ้า' },
        { name: 'MacBook Pro M3', movement: 65, category: 'อิเล็กทรอนิกส์' },
        { name: 'กาแฟอาราบิก้า', movement: 58, category: 'อาหาร' }
    ];

    const recentActivities = [
        {
            id: 1,
            product: { name: 'iPhone 15 Pro' },
            user: { name: 'สมชาย จันทร์' },
            type: 'in',
            quantity: 50,
            created_at: new Date(Date.now() - 30 * 60000).toISOString(),
            notes: 'เข้าสินค้าใหม่จากซัพพลายเออร์'
        },
        {
            id: 2,
            product: { name: 'Samsung TV 55"' },
            user: { name: 'สมหญิง ดี' },
            type: 'out',
            quantity: 5,
            created_at: new Date(Date.now() - 60 * 60000).toISOString(),
            notes: 'ขายให้ลูกค้าปลีก'
        },
        {
            id: 3,
            product: { name: 'Nike Air Max' },
            user: { name: 'วิชัย เก่ง' },
            type: 'adjustment',
            quantity: 3,
            created_at: new Date(Date.now() - 90 * 60000).toISOString(),
            notes: 'ปรับปรุงสต็อกหลังตรวจนับ'
        }
    ];

    const inventoryTrend = [
        { month: 'ม.ค.', value: 2200000, products: 1180 },
        { month: 'ก.พ.', value: 2350000, products: 1220 },
        { month: 'มี.ค.', value: 2180000, products: 1195 },
        { month: 'เม.ย.', value: 2420000, products: 1250 },
        { month: 'พ.ค.', value: 2456789, products: 1250 },
    ];

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('th-TH', {
            style: 'currency',
            currency: 'THB'
        }).format(amount);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatNumber = (number) => {
        return new Intl.NumberFormat('th-TH').format(number);
    };

    const getTimeAgo = (dateString) => {
        if (!dateString) return 'ไม่มีการอัปเดตล่าสุด';
        
        const now = new Date();
        const past = new Date(dateString);
        const diffInSeconds = Math.floor((now - past) / 1000);
        
        if (diffInSeconds < 60) return `${diffInSeconds} วินาทีที่แล้ว`;
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} นาทีที่แล้ว`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} ชั่วโมงที่แล้ว`;
        return `${Math.floor(diffInSeconds / 86400)} วันที่แล้ว`;
    };

    const StatsCard = ({ title, value, icon, bgColor, textColor, trend, trendValue }) => (
        <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 overflow-hidden group">
            <div className="p-6">
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
                        <p className="text-2xl font-bold text-gray-900">{value}</p>
                        {trend && (
                            <div className={`flex items-center mt-2 text-sm ${
                                trend === 'up' ? 'text-green-600' : 
                                trend === 'down' ? 'text-red-600' : 'text-gray-500'
                            }`}>
                                {trend === 'up' && (
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 17l9.2-9.2M17 8v9m-9-9h9" />
                                    </svg>
                                )}
                                {trend === 'down' && (
                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17l-9.2-9.2M8 16V7m9 9H8" />
                                    </svg>
                                )}
                                <span className="font-medium">{trendValue}</span>
                            </div>
                        )}
                    </div>
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${bgColor} group-hover:scale-110 transition-transform duration-300`}>
                        <svg className={`w-7 h-7 ${textColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {icon}
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    );

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
                    <p className="text-sm font-medium text-gray-900 mb-2">{`วันที่: ${label}`}</p>
                    {payload.map((entry, index) => (
                        <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {`${entry.name}: ${entry.value} รายการ`}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="p-6">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">แดชบอร์ดผู้ดูแลระบบ</h1>
                        <p className="text-gray-600 mt-2">ภาพรวมระบบจัดการสินค้าคงคลัง</p>
                    </div>

                    {/* Stats Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <StatsCard
                            title="สินค้า ทั้งหมด"
                            value={formatNumber(stats?.totalProducts || 0)}
                            bgColor="bg-blue-100"
                            textColor="text-blue-600"
                            trend="up"
                            trendValue="+12.5%"
                            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />}
                        />
                        
                        <StatsCard
                            title="หมวดหมู่ทั้งหมด"
                            value={formatNumber(stats?.totalCategories || 0)}
                            bgColor="bg-green-100"
                            textColor="text-green-600"
                            trend="up"
                            trendValue="+3.2%"
                            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />}
                        />

                        <StatsCard
                            title="สินค้าคงเหลือน้อย"
                            value={formatNumber(stats?.lowStockProducts || 0)}
                            bgColor="bg-yellow-100"
                            textColor="text-yellow-600"
                            trend="down"
                            trendValue="-5.8%"
                            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />}
                        />
                    </div>

                    {/* Charts Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Stock Movement Chart */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900">การเคลื่อนไหวสต็อก</h3>
                                    <p className="text-sm text-gray-600 mt-1">7 วันที่ผ่านมา</p>
                                </div>
                                <select 
                                    value={selectedPeriod} 
                                    onChange={(e) => setSelectedPeriod(e.target.value)}
                                    className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="7days">7 วันล่าสุด</option>
                                    <option value="30days">30 วันล่าสุด</option>
                                    <option value="90days">3 เดือนล่าสุด</option>
                                </select>
                            </div>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={stockMovementData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                        <XAxis 
                                            dataKey="date" 
                                            stroke="#6b7280"
                                            fontSize={12}
                                            tickFormatter={(value) => new Date(value).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                                        />
                                        <YAxis stroke="#6b7280" fontSize={12} />
                                        <Tooltip content={<CustomTooltip />} />
                                        <Legend />
                                        <Line 
                                            type="monotone" 
                                            dataKey="in" 
                                            stroke="#10b981" 
                                            strokeWidth={3}
                                            name="นำเข้า"
                                            dot={{ fill: '#10b981', r: 6 }}
                                            activeDot={{ r: 8 }}
                                        />
                                        <Line 
                                            type="monotone" 
                                            dataKey="out" 
                                            stroke="#ef4444" 
                                            strokeWidth={3}
                                            name="เบิกออก"
                                            dot={{ fill: '#ef4444', r: 6 }}
                                            activeDot={{ r: 8 }}
                                        />
                                        <Line 
                                            type="monotone" 
                                            dataKey="adjustment" 
                                            stroke="#f59e0b" 
                                            strokeWidth={2}
                                            name="ปรับปรุง"
                                            dot={{ fill: '#f59e0b', r: 4 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Category Distribution */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="mb-6">
                                <h3 className="text-xl font-semibold text-gray-900">การกระจายตัวตามหมวดหมู่</h3>
                                <p className="text-sm text-gray-600 mt-1">จำนวนสินค้าในแต่ละหมวดหมู่</p>
                            </div>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryDistribution}
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={80}
                                            innerRadius={40}
                                            dataKey="value"
                                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                            labelLine={false}
                                        >
                                            {categoryDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            formatter={(value, name) => [
                                                `${formatNumber(value)} รายการ`,
                                                name
                                            ]}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Inventory Value Trend */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
                        <div className="mb-6">
                            <h3 className="text-xl font-semibold text-gray-900">แนวโน้มมูลค่าสินค้าคงคลัง</h3>
                            <p className="text-sm text-gray-600 mt-1">มูลค่ารวมของสินค้าในแต่ละเดือน</p>
                        </div>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={inventoryTrend}>
                                    <defs>
                                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                                    <YAxis 
                                        stroke="#6b7280" 
                                        fontSize={12}
                                        tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                                    />
                                    <Tooltip 
                                        formatter={(value, name) => [
                                            name === 'value' ? formatCurrency(value) : formatNumber(value),
                                            name === 'value' ? 'มูลค่า' : 'จำนวนสินค้า'
                                        ]}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="value" 
                                        stroke="#3b82f6" 
                                        fillOpacity={1} 
                                        fill="url(#colorValue)"
                                        strokeWidth={3}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Recent Activities */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-6 border-b border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xl font-semibold text-gray-900">กิจกรรมล่าสุด</h3>
                                        <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                            ดูทั้งหมด
                                        </button>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <div className="space-y-6">
                                        {recentActivities && recentActivities.length > 0 ? (
                                            recentActivities.map((activity) => (
                                                <div key={activity.id} className="flex items-start space-x-4">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm ${
                                                        activity.type === 'in' ? 'bg-green-500' : 
                                                        activity.type === 'out' ? 'bg-red-500' : 'bg-yellow-500'
                                                    }`}>
                                                        {activity.type === 'in' ? '+' : activity.type === 'out' ? '-' : '~'}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between">
                                                            <p className="text-sm font-medium text-gray-900">
                                                                {activity.product?.name || 'ไม่ระบุสินค้า'}
                                                            </p>
                                                            <p className="text-sm text-gray-500">
                                                                {formatDate(activity.created_at)}
                                                            </p>
                                                        </div>
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            <span className="font-medium">
                                                                {activity.type === 'in' ? 'นำเข้า' : 
                                                                 activity.type === 'out' ? 'เบิกออก' : 'ปรับปรุงสต็อก'}
                                                            </span>
                                                            {' '}{activity.quantity} หน่วย โดย {activity.user?.name || 'ไม่ระบุผู้ใช้'}
                                                        </p>
                                                        {activity.notes && (
                                                            <p className="text-xs text-gray-500 mt-1 bg-gray-50 rounded-lg px-3 py-2">
                                                                {activity.notes}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-8">
                                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                    </svg>
                                                </div>
                                                <p className="text-gray-500 text-sm">ยังไม่มีกิจกรรมล่าสุด</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Top Moving Products & Quick Stats */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                                <div className="p-6 border-b border-gray-100">
                                    <h3 className="text-xl font-semibold text-gray-900">สินค้าที่มีการเคลื่อนไหวสูงสุด</h3>
                                    <p className="text-sm text-gray-600 mt-1">7 วันที่ผ่านมา</p>
                                </div>
                                <div className="p-6">
                                    <div className="space-y-4">
                                        {topMovingProducts.map((item, index) => (
                                            <div key={index} className="flex items-center space-x-4">
                                                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                                                    {index + 1}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-gray-900 truncate">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {item.category}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-bold text-gray-900">
                                                        {formatNumber(item.movement)}
                                                    </p>
                                                    <p className="text-xs text-gray-500">การเคลื่อนไหว</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6">
                                <h4 className="text-lg font-semibold text-gray-900 mb-4">สถิติย่อ</h4>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">การเคลื่อนไหววันนี้</span>
                                        <span className="text-sm font-semibold text-gray-900">
                                            {formatNumber(quickStats?.todayMovements || 0)} รายการ
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">สินค้าใหม่เดือนนี้</span>
                                        <span className="text-sm font-semibold text-gray-900">
                                            {formatNumber(quickStats?.newProductsThisMonth || 0)} รายการ
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">ผู้ใช้งานออนไลน์</span>
                                        <div className="flex items-center space-x-2">
                                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                            <span className="text-sm font-semibold text-gray-900">
                                                {formatNumber(quickStats?.usersOnline || 0)} คน
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">อัปเดตล่าสุด</span>
                                        <span className="text-sm font-semibold text-gray-900">
                                            {getTimeAgo(quickStats?.lastUpdated)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}