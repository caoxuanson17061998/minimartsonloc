import {
  PrismaClient,
  Role,
  UserStatus,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ActorType,
  DiscountType,
  PromotionScope,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function removeDiacritics(str: string): string {
  let result = str.toLowerCase();
  result = result.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  result = result.replace(/[đĐ]/g, "d");
  return result.trim();
}

async function main() {
  console.log("🌱 Starting seed for Minimart Sonloc...");

  const passwordHash = await bcrypt.hash("Password@123", 10);

  // 1. Seed Accounts (OWNER & STAFF)
  console.log("👤 Creating default admin accounts...");
  const owner = await prisma.user.upsert({
    where: { email: "admin@sonloc.vn" },
    update: {
      name: "Chủ cửa hàng Sonloc",
      role: Role.OWNER,
      status: UserStatus.ACTIVE,
      passwordHash,
    },
    create: {
      email: "admin@sonloc.vn",
      phone: "0912345678",
      name: "Chủ cửa hàng Sonloc",
      role: Role.OWNER,
      status: UserStatus.ACTIVE,
      passwordHash,
    },
  });

  const staff = await prisma.user.upsert({
    where: { email: "nhanvien@sonloc.vn" },
    update: {
      name: "Nhân viên Bán hàng",
      role: Role.STAFF,
      status: UserStatus.ACTIVE,
      passwordHash,
    },
    create: {
      email: "nhanvien@sonloc.vn",
      phone: "0987654321",
      name: "Nhân viên Bán hàng",
      role: Role.STAFF,
      status: UserStatus.ACTIVE,
      passwordHash,
    },
  });

  console.log(`✓ OWNER: ${owner.email}, STAFF: ${staff.email}`);

  // 2. StoreSettings
  console.log("⚙️ Creating StoreSettings (id: 1)...");
  await prisma.storeSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      storeName: "Minimart Sonloc",
      phone: "0915142012",
      address: "371 Lý Nhân Tông, Hạc Thành, Thanh Hóa",
      openingHours: "8:00 - 21:30 hàng ngày",
      shippingFee: 30000,
      freeShippingThreshold: 500000,
      lowStockThreshold: 5,
      codEnabled: true,
      sepayEnabled: true,
      shippingPolicy: "Giao hàng toàn quốc trong 2-4 ngày làm việc. Miễn phí vận chuyển cho đơn hàng từ 500.000đ.",
      returnPolicy: "Đổi trả miễn phí trong vòng 7 ngày nếu sản phẩm có lỗi từ nhà sản xuất hoặc hư hỏng trong quá trình vận chuyển.",
    },
  });
  console.log("✓ StoreSettings initialized.");

  // 3. Categories (8 Household Categories)
  console.log("📁 Creating 8 standard household categories...");
  const categoriesData = [
    { name: "Nồi, xoong, chảo", slug: "noi-xoong-chao", sortOrder: 1, imageUrl: "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=800&auto=format&fit=crop" },
    { name: "Đồ dùng nhà bếp", slug: "do-dung-nha-bep", sortOrder: 2, imageUrl: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop" },
    { name: "Hộp đựng thực phẩm", slug: "hop-dung-thuc-pham", sortOrder: 3, imageUrl: "https://images.unsplash.com/photo-1590736969955-71cc94801759?w=500&auto=format&fit=crop" },
    { name: "Đồ gia dụng phòng khách", slug: "do-gia-dung-phong-khach", sortOrder: 4, imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500&auto=format&fit=crop" },
    { name: "Thiết bị điện gia dụng", slug: "thiet-bi-dien-gia-dung", sortOrder: 5, imageUrl: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&auto=format&fit=crop" },
    { name: "Dụng cụ vệ sinh & dọn dẹp", slug: "dung-cu-ve-sinh-don-dep", sortOrder: 6, imageUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&auto=format&fit=crop" },
    { name: "Đồ dùng phòng tắm", slug: "do-dung-phong-tam", sortOrder: 7, imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=500&auto=format&fit=crop" },
    { name: "Đồ dùng tiện ích gia đình", slug: "do-dung-tien-ich-gia-dinh", sortOrder: 8, imageUrl: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=500&auto=format&fit=crop" },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder, imageUrl: cat.imageUrl, isVisible: true },
      create: { name: cat.name, slug: cat.slug, sortOrder: cat.sortOrder, imageUrl: cat.imageUrl, isVisible: true },
    });
    categories[cat.slug] = record.id;
  }
  console.log("✓ 8 Categories created.");

  // 4. Products & Variants
  console.log("📦 Creating sample products...");

  // Product 1: Simple product without variants
  const p1Name = "Chảo chống dính vân đá đáy từ 28cm";
  const p1 = await prisma.product.upsert({
    where: { slug: "chao-chong-dinh-van-da-day-tu-28cm" },
    update: {},
    create: {
      name: p1Name,
      nameNormalized: removeDiacritics(p1Name),
      slug: "chao-chong-dinh-van-da-day-tu-28cm",
      categoryId: categories["noi-xoong-chao"],
      description: "Chảo chống dính vân đá siêu bền, đáy từ bắt nhiệt nhanh, dùng được cho mọi loại bếp kể cả bếp từ. Lớp chống dính an toàn sức khỏe không chứa PFOA.",
      specs: "Đường kính: 28cm\nChất liệu: Hợp kim nhôm phủ đá hoa cương\nLoại đáy: Đáy từ tổ ong\nTay cầm: Nhựa Bakelite cách nhiệt",
      isVisible: true,
      variantAttributeName: null,
      minPrice: 250000,
      totalStock: 15,
      images: {
        create: [
          { url: "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=800&auto=format&fit=crop", sortOrder: 0 },
        ],
      },
      variants: {
        create: [
          {
            optionValue: null,
            price: 280000,
            salePrice: 250000,
            stockQty: 15,
            isDefault: true,
          },
        ],
      },
    },
  });

  // Product 2: Product with variants (Dung tích)
  const p2Name = "Nồi chiên không dầu điện tử cao cấp";
  const p2 = await prisma.product.upsert({
    where: { slug: "noi-chien-khong-dau-dien-tu-cao-cap" },
    update: {},
    create: {
      name: p2Name,
      nameNormalized: removeDiacritics(p2Name),
      slug: "noi-chien-khong-dau-dien-tu-cao-cap",
      categoryId: categories["thiet-bi-dien-gia-dung"],
      description: "Nồi chiên không dầu công nghệ Rapid Air giảm 80% lượng dầu mỡ. Bảng điều khiển cảm ứng với 8 chương trình nấu cài đặt sẵn.",
      specs: "Công suất: 1800W\nĐiện áp: 220V - 50Hz\nMàn hình: Cảm ứng LED\nBảo hành: 12 tháng chính hãng",
      isVisible: true,
      variantAttributeName: "Dung tích",
      minPrice: 850000,
      totalStock: 13,
      images: {
        create: [
          { url: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop", sortOrder: 0 },
        ],
      },
      variants: {
        create: [
          {
            optionValue: "5.0L",
            price: 950000,
            salePrice: 850000,
            stockQty: 8,
            isDefault: false,
          },
          {
            optionValue: "6.5L",
            price: 1250000,
            salePrice: 1150000,
            stockQty: 5,
            isDefault: false,
          },
        ],
      },
    },
  });

  // Product 3: Low stock item
  const p3Name = "Kệ để bát đĩa inox 304 2 tầng";
  const p3 = await prisma.product.upsert({
    where: { slug: "ke-de-bat-dia-inox-304-2-tang" },
    update: {},
    create: {
      name: p3Name,
      nameNormalized: removeDiacritics(p3Name),
      slug: "ke-de-bat-dia-inox-304-2-tang",
      categoryId: categories["do-dung-nha-bep"],
      description: "Kệ úp chén bát inox 304 không gỉ sét, kèm khay hứng nước thông minh tiện lợi, tiết kiệm không gian bàn bếp.",
      specs: "Kích thước: 42 x 26 x 38 cm\nChất liệu: Inox 304 cao cấp",
      isVisible: true,
      variantAttributeName: null,
      minPrice: 320000,
      totalStock: 3, // Sắp hết hàng (< 5)
      images: {
        create: [
          { url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop", sortOrder: 0 },
        ],
      },
      variants: {
        create: [
          {
            optionValue: null,
            price: 320000,
            salePrice: null,
            stockQty: 3,
            isDefault: true,
          },
        ],
      },
    },
  });

  // Product 4: Out of stock item
  const p4Name = "Cây lau nhà tự vắt thông minh 360 độ";
  const p4 = await prisma.product.upsert({
    where: { slug: "cay-lau-nha-tu-vat-thong-minh-360-do" },
    update: {
      totalStock: 0,
    },
    create: {
      name: p4Name,
      nameNormalized: removeDiacritics(p4Name),
      slug: "cay-lau-nha-tu-vat-thong-minh-360-do",
      categoryId: categories["dung-cu-ve-sinh-don-dep"],
      description: "Cây lau nhà tự vắt chổi lau phẳng, xoay 360 độ lau sạch mọi ngóc ngách gầm giường, tủ.",
      specs: "Chiều dài cán: 135cm\nBàn lau: 38 x 12cm",
      isVisible: true,
      variantAttributeName: null,
      minPrice: 190000,
      totalStock: 0, // Hết hàng
      images: {
        create: [
          { url: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&auto=format&fit=crop", sortOrder: 0 },
        ],
      },
      variants: {
        create: [
          {
            optionValue: null,
            price: 190000,
            salePrice: null,
            stockQty: 0,
            isDefault: true,
          },
        ],
      },
    },
  });
  await prisma.productVariant.updateMany({
    where: { productId: p4.id },
    data: { stockQty: 0 },
  });

  // Ensure Product 1 has the valid image
  await prisma.productImage.deleteMany({ where: { productId: p1.id } });
  await prisma.productImage.create({
    data: {
      productId: p1.id,
      url: "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=800&auto=format&fit=crop",
      sortOrder: 0,
    },
  });

  console.log("✓ Sample products created.");

  // 5. Promotions & Coupons
  console.log("🏷️ Creating sample promotion and coupon voucher...");
  const now = new Date();
  const nextMonth = new Date();
  nextMonth.setDate(now.getDate() + 30);

  await prisma.promotion.upsert({
    where: { couponCode: "SONLOC50" },
    update: {},
    create: {
      name: "Voucher giảm 50.000đ cho đơn từ 300k",
      discountType: DiscountType.FIXED,
      discountValue: 50000,
      scope: PromotionScope.ORDER,
      couponCode: "SONLOC50",
      minOrderValue: 300000,
      maxUses: 100,
      usedCount: 0,
      startAt: now,
      endAt: nextMonth,
      isActive: true,
    },
  });
  console.log("✓ Coupon SONLOC50 created.");

  // 6. Sample Customer & Order
  console.log("🛒 Creating sample customer and order...");
  const customer = await prisma.customer.upsert({
    where: { phoneNormalized: "0987654321" },
    update: {},
    create: {
      phoneNormalized: "0987654321",
      name: "Nguyễn Văn An",
      lastAddress: "Số 45 Lê Lợi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    },
  });

  const p1Variant = await prisma.productVariant.findFirst({
    where: { productId: p1.id },
  });

  if (p1Variant) {
    const existingOrder = await prisma.order.findUnique({
      where: { code: "SL260819-001" },
    });

    if (!existingOrder) {
      await prisma.order.create({
        data: {
          code: "SL260819-001",
          customerId: customer.id,
          recipientName: "Nguyễn Văn An",
          phone: "0987.654.321",
          phoneNormalized: "0987654321",
          address: "Số 45 Lê Lợi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh",
          note: "Giao trong giờ hành chính giúp mình nhé.",
          subtotal: 250000,
          shippingFee: 30000,
          discountAmount: 0,
          total: 280000,
          paymentMethod: PaymentMethod.COD,
          paymentStatus: PaymentStatus.UNPAID,
          status: OrderStatus.PENDING,
          items: {
            create: [
              {
                variantId: p1Variant.id,
                productName: p1.name,
                variantLabel: null,
                imageUrl: "https://images.unsplash.com/photo-1584990347449-3970b891a27e?w=800&auto=format&fit=crop",
                unitPrice: 250000,
                quantity: 1,
                lineTotal: 250000,
              },
            ],
          },
          statusHistories: {
            create: [
              {
                fromStatus: null,
                toStatus: OrderStatus.PENDING,
                actorType: ActorType.CUSTOMER,
                note: "Khách hàng tạo đơn COD",
              },
            ],
          },
        },
      });
      console.log("✓ Sample order SL260819-001 created.");
    }
  }

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
