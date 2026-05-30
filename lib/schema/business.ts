import {
  mysqlTable,
  int,
  varchar,
  text,
  decimal,
  tinyint,
  timestamp,
  datetime,
  bigint,
  mysqlEnum,
  json,
  index,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

export const shops = mysqlTable(
  "shops",
  {
    id: int("id").autoincrement().notNull(),
    name: varchar("name", { length: 45 }),
    slug: varchar("slug", { length: 45 }).notNull(),
    isActive: tinyint("is_active").default(1),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => [uniqueIndex("slug_UNIQUE").on(t.slug)],
);

export const productCategories = mysqlTable(
  "product_categories",
  {
    id: int("id").autoincrement().primaryKey(),
    section: mysqlEnum("section", ["bar", "merchandise", "vip"]).notNull(),
    name: varchar("name", { length: 100 }).notNull(),
    slug: varchar("slug", { length: 100 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => [uniqueIndex("slug").on(t.slug)],
);

export const products = mysqlTable(
  "products",
  {
    id: int("id").autoincrement().primaryKey(),
    categoryId: int("category_id").notNull(),
    shop: varchar("shop", { length: 45 }),
    name: varchar("name", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull(),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    discountPrice: decimal("discount_price", { precision: 10, scale: 2 }),
    stock: int("stock").notNull().default(0),
    isActive: tinyint("is_active").default(1),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
  },
  (t) => [
    uniqueIndex("slug").on(t.slug),
    index("category_id").on(t.categoryId),
    index("products_ibfk_2_idx").on(t.shop),
  ],
);

export const productVariants = mysqlTable(
  "product_variants",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("product_id").notNull(),
    size: varchar("size", { length: 20 }),
    stock: int("stock").notNull().default(0),
    price: decimal("price", { precision: 10, scale: 2 }),
    sku: varchar("sku", { length: 50 }),
    isActive: tinyint("is_active").default(1),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
  },
  (t) => [index("product_id").on(t.productId)],
);

export const vipProductDetails = mysqlTable("vip_product_details", {
  productId: int("product_id").primaryKey().notNull(),
  description: text("description"),
  seats: int("seats").notNull(),
  initialStock: int("initial_stock").notNull(),
  badge: json("badge").notNull(),
});

export const vipProductInclusions = mysqlTable(
  "vip_product_inclusions",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("product_id").notNull(),
    label: varchar("label", { length: 255 }).notNull(),
    value: text("value").notNull(),
    sortOrder: int("sort_order").default(0),
  },
  (t) => [index("product_id").on(t.productId)],
);

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  orderNo: varchar("order_no", { length: 45 }).notNull(),
  tableCode: varchar("table_code", { length: 10 }),
  total: decimal("total", { precision: 10, scale: 2 }),
  paymentStatus: varchar("payment_status", { length: 45 }),
  orderStatus: mysqlEnum("order_status", [
    "pending",
    "processing",
    "fulfilled",
    "cancelled",
    "confirmed",
  ]).default("pending"),
  customerName: varchar("customer_name", { length: 45 }),
  email: varchar("email", { length: 45 }),
  phone: varchar("phone", { length: 45 }),
  emailSent: varchar("email_sent", { length: 45 }),
  shopId: int("shop_id"),
  collectionSlot: varchar("collection_slot", { length: 45 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").onUpdateNow(),
  parentOrderId: int("parent_order_id"),
  isParent: tinyint("is_parent").default(0),
});

export const orderItems = mysqlTable("order_items", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("product_id"),
  orderId: int("order_id"),
  quantity: int("quantity"),
  price: decimal("price", { precision: 10, scale: 2 }),
  variantId: int("variant_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orderPayments = mysqlTable("order_payments", {
  id: int("id").autoincrement().primaryKey(),
  orderRef: varchar("order_ref", { length: 45 }),
  trxId: varchar("trx_id", { length: 100 }),
  trxRes: text("trx_res"),
  paymentStatus: mysqlEnum("payment_status", ["success", "partial", "failed"]),
  paymentStatusCode: varchar("payment_status_code", { length: 45 }),
  paymentStatusDesc: varchar("payment_status_desc", { length: 255 }),
  paymentMethod: mysqlEnum("payment_method", ["mpesa", "card"]),
  paymentTotal: decimal("payment_total", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").onUpdateNow(),
});

export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  reference: varchar("reference", { length: 45 }),
  paymentDesc: varchar("payment_desc", { length: 45 }),
  transCode: varchar("trans_code", { length: 45 }),
  transAmount: decimal("trans_amount", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const carPasses = mysqlTable(
  "car_passes",
  {
    id: int("id").autoincrement().primaryKey(),
    passCode: varchar("pass_code", { length: 10 }).notNull(),
    status: mysqlEnum("status", [
      "available",
      "allocated",
      "used",
      "expired",
    ]).default("available"),
    description: text("description"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
  },
  (t) => [
    uniqueIndex("pass_code").on(t.passCode),
    index("idx_pass_code").on(t.passCode),
    index("idx_status").on(t.status),
  ],
);

export const bookingCarPasses = mysqlTable(
  "booking_car_passes",
  {
    id: int("id").autoincrement().primaryKey(),
    orderId: int("order_id").notNull(),
    carPassId: int("car_pass_id").notNull(),
    allocatedAt: timestamp("allocated_at").defaultNow(),
    usedAt: timestamp("used_at"),
    expiresAt: timestamp("expires_at"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
  },
  (t) => [
    uniqueIndex("unique_car_pass_allocation").on(t.carPassId),
    index("idx_order_id").on(t.orderId),
    index("idx_allocated_at").on(t.allocatedAt),
  ],
);

export const customerWaitlist = mysqlTable(
  "customer_wailtlist",
  {
    id: int("id").autoincrement().primaryKey(),
    userName: varchar("user_name", { length: 45 }),
    userEmail: varchar("user_email", { length: 45 }),
    userPhone: varchar("user_phone", { length: 45 }),
    createdAt: timestamp("created_at").defaultNow(),
    allowSms: tinyint("allow_sms").default(0),
    allowEmail: tinyint("allow_email").default(1),
  },
  (t) => [
    uniqueIndex("user_email_UNIQUE").on(t.userEmail),
    uniqueIndex("user_phone_UNIQUE").on(t.userPhone),
  ],
);

export const vipTablesInventory = mysqlTable(
  "vip_tables_inventory",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    tableCode: varchar("table_code", { length: 10 }),
    pool: mysqlEnum("pool", ["reserved", "general"]),
    status: mysqlEnum("status", ["available", "reserved", "sold"]).default(
      "available",
    ),
    assignedProductId: bigint("assigned_product_id", { mode: "number" }),
    reservedByOrder: bigint("reserved_by_order", { mode: "number" }),
    reservedAt: datetime("reserved_at"),
  },
  (t) => [uniqueIndex("table_code").on(t.tableCode)],
);

export const adminAuditLog = mysqlTable("admin_audit_log", {
  id: int("id").autoincrement().primaryKey(),
  adminUserId: varchar("admin_user_id", { length: 36 }).notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  resourceType: varchar("resource_type", { length: 50 }).notNull(),
  resourceId: varchar("resource_id", { length: 100 }),
  oldValue: json("old_value"),
  newValue: json("new_value"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adminSettings = mysqlTable("admin_settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value").notNull(),
  description: varchar("description", { length: 255 }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
  updatedBy: varchar("updated_by", { length: 36 }),
});
