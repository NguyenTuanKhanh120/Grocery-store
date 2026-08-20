export const categoriesDemo = [
  { id: 'cat1', name: 'Nước giải khát', description: 'Các loại nước uống', status: 'ACTIVE', createdAt: '2026-08-01' },
  { id: 'cat2', name: 'Mì ăn liền', description: 'Mì gói và thực phẩm tiện lợi', status: 'ACTIVE', createdAt: '2026-08-01' },
  { id: 'cat3', name: 'Bánh kẹo', description: 'Bánh, kẹo và đồ ăn vặt', status: 'ACTIVE', createdAt: '2026-08-02' },
  { id: 'cat4', name: 'Sữa', description: 'Sữa tươi và sữa hộp', status: 'ACTIVE', createdAt: '2026-08-02' },
  { id: 'cat5', name: 'Gia vị', description: 'Gia vị nấu ăn', status: 'ACTIVE', createdAt: '2026-08-03' },
]

export const productsDemo = [
  { id: 'p1', code: 'SP001', name: 'Coca Cola 330ml', categoryId: 'cat1', categoryName: 'Nước giải khát', purchasePrice: 7000, sellingPrice: 10000, quantity: 50, unit: 'Lon', barcode: '8934588012228', imageUrl: '/products/coca-cola-330ml.png', status: 'ACTIVE' },
  { id: 'p2', code: 'SP002', name: 'Pepsi 330ml', categoryId: 'cat1', categoryName: 'Nước giải khát', purchasePrice: 7000, sellingPrice: 10000, quantity: 42, unit: 'Lon', barcode: '8934588022227', imageUrl: '/products/pepsi-330ml.png', status: 'ACTIVE' },
  { id: 'p3', code: 'SP003', name: 'Mì Hảo Hảo tôm chua cay', categoryId: 'cat2', categoryName: 'Mì ăn liền', purchasePrice: 3000, sellingPrice: 4000, quantity: 8, unit: 'Gói', barcode: '8934563138164', imageUrl: '/products/mi-hao-hao.png', status: 'ACTIVE' },
  { id: 'p4', code: 'SP004', name: 'Sữa tươi TH True Milk', categoryId: 'cat4', categoryName: 'Sữa', purchasePrice: 27000, sellingPrice: 32000, quantity: 24, unit: 'Lốc', barcode: '8935212801902', imageUrl: '/products/sua-tuoi-180ml.png', status: 'ACTIVE' },
  { id: 'p5', code: 'SP005', name: 'Bánh Oreo Vanilla 133g', categoryId: 'cat3', categoryName: 'Bánh kẹo', purchasePrice: 15000, sellingPrice: 19000, quantity: 6, unit: 'Gói', barcode: '8934680019910', imageUrl: '/products/banh-sandwich-133g.png', status: 'ACTIVE' },
  { id: 'p6', code: 'SP006', name: 'Nước mắm Nam Ngư 500ml', categoryId: 'cat5', categoryName: 'Gia vị', purchasePrice: 29000, sellingPrice: 35000, quantity: 0, unit: 'Chai', barcode: '8936029050125', imageUrl: '/products/nuoc-mam-500ml.png', status: 'ACTIVE' },
  { id: 'p7', code: 'SP007', name: 'Nước suối Aquafina 500ml', categoryId: 'cat1', categoryName: 'Nước giải khát', purchasePrice: 4000, sellingPrice: 6000, quantity: 68, unit: 'Chai', barcode: '8934588173059', imageUrl: '/products/nuoc-suoi-500ml.png', status: 'ACTIVE' },
  { id: 'p8', code: 'SP008', name: 'Kẹo Alpenliebe hương dâu', categoryId: 'cat3', categoryName: 'Bánh kẹo', purchasePrice: 9000, sellingPrice: 12000, quantity: 31, unit: 'Gói', barcode: '8935001712340', imageUrl: '/products/keo-dau.png', status: 'ACTIVE' },
]

export const customersDemo = [
  { id: 'c1', name: 'Nguyễn Văn Nam', phone: '0902222222', email: 'nam@gmail.com', address: 'Quận 7, TP.HCM', points: 248, totalSpent: 2480000, status: 'ACTIVE' },
  { id: 'c2', name: 'Trần Ngọc Lan', phone: '0918384555', email: 'lan@gmail.com', address: 'Thủ Đức, TP.HCM', points: 186, totalSpent: 1860000, status: 'ACTIVE' },
  { id: 'c3', name: 'Lê Minh Khoa', phone: '0981122003', email: '', address: 'Bình Thạnh, TP.HCM', points: 92, totalSpent: 920000, status: 'ACTIVE' },
]

export const suppliersDemo = [
  { id: 's1', name: 'Công ty TNHH Suntory PepsiCo', phone: '02838219437', email: 'sales@pepsico.vn', address: 'TP. Hồ Chí Minh', status: 'ACTIVE' },
  { id: 's2', name: 'Công ty Acecook Việt Nam', phone: '02838154064', email: 'info@acecookvietnam.com', address: 'Tân Phú, TP.HCM', status: 'ACTIVE' },
  { id: 's3', name: 'Nhà phân phối Minh Phát', phone: '0901111111', email: 'minhphat@gmail.com', address: 'Quận 12, TP.HCM', status: 'ACTIVE' },
]

export const usersDemo = [
  { id: 'u1', fullName: 'Nguyễn Minh Anh', username: 'admin', phone: '0901234567', email: 'admin@grovia.vn', role: 'ADMIN', status: 'ACTIVE', createdAt: '2026-05-10' },
  { id: 'u2', fullName: 'Trần Thu Hà', username: 'thuha', phone: '0935123321', email: 'ha@grovia.vn', role: 'USER', status: 'ACTIVE', createdAt: '2026-06-12' },
  { id: 'u3', fullName: 'Phạm Tuấn Kiệt', username: 'tuankiet', phone: '0976432110', email: 'kiet@grovia.vn', role: 'USER', status: 'LOCKED', createdAt: '2026-07-01' },
]

export const invoicesDemo = [
  { id: 'i1', invoiceCode: 'HD260813104211', customer: customersDemo[0], employee: { name: 'Trần Thu Hà' }, totalAmount: 186000, paymentMethod: 'CASH', createdAt: '2026-08-13T10:42:11Z', items: [{ productName: 'Coca Cola 330ml', quantity: 2 }] },
  { id: 'i2', invoiceCode: 'HD260813101504', customer: customersDemo[1], employee: { name: 'Nguyễn Minh Anh' }, totalAmount: 248000, paymentMethod: 'BANK_TRANSFER', createdAt: '2026-08-13T10:15:04Z', items: [{ productName: 'Sữa tươi TH True Milk', quantity: 4 }] },
  { id: 'i3', invoiceCode: 'HD260813094809', customer: null, employee: { name: 'Trần Thu Hà' }, totalAmount: 74000, paymentMethod: 'CASH', createdAt: '2026-08-13T09:48:09Z', items: [{ productName: 'Mì Hảo Hảo', quantity: 5 }] },
]

export const dailyRevenueDemo = [
  { label: '07/08', revenue: 2850000, invoices: 48 }, { label: '08/08', revenue: 3420000, invoices: 56 },
  { label: '09/08', revenue: 3190000, invoices: 52 }, { label: '10/08', revenue: 4680000, invoices: 74 },
  { label: '11/08', revenue: 3960000, invoices: 63 }, { label: '12/08', revenue: 5210000, invoices: 81 },
  { label: '13/08', revenue: 4560000, invoices: 68 },
]

export const bestSellersDemo = [
  { productId: 'p1', productCode: 'SP001', productName: 'Coca Cola 330ml', quantitySold: 128, revenue: 1280000 },
  { productId: 'p3', productCode: 'SP003', productName: 'Mì Hảo Hảo', quantitySold: 116, revenue: 464000 },
  { productId: 'p7', productCode: 'SP007', productName: 'Aquafina 500ml', quantitySold: 94, revenue: 564000 },
  { productId: 'p4', productCode: 'SP004', productName: 'Sữa TH True Milk', quantitySold: 72, revenue: 2304000 },
]
