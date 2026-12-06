# ADKart Database Schemas (Mongoose / MongoDB Atlas)

All models are defined in `server/src/models/`:

1. **`User` (`User.js`)**
   - Fields: `name`, `email` (unique), `passwordHash` (`select: false`, hashed via `bcryptjs`), `phone`, `role` (`'customer' | 'admin'`), `isActive`, `defaultAddress` (`ObjectId -> Address`), `recentlyViewed` (`[{ product: ObjectId -> Product, viewedAt }]`).
2. **`Category` (`Category.js`)**
   - Fields: `name` (unique), `slug` (unique), `description`, `image`, `icon`, `parentCategory` (`ObjectId -> Category`), `displayOrder`, `isActive`.
3. **`Product` (`Product.js`)**
   - Fields: `title`, `slug` (unique), `description`, `brand`, `category` (`ObjectId -> Category`), `images` (`[{ url, alt }]`), `price` (MRP), `discountPercent` (`0..95`), `sellingPrice` (computed via `pre('validate')`), `stock` (`>= 0`), `sku` (unique uppercase), `highlights`, `specifications` (`Map`), `ratingAverage`, `reviewCount`, `soldCount`, `isFeatured`, `isTrending`, `isSpecialOffer`, `isActive`.
   - Indexes: Text index `(title, brand, description)`, compound indexes on `(isActive, category, sellingPrice)`, `(isActive, soldCount)`, and `(isActive, ratingAverage)`.
4. **`Cart` (`Cart.js`)**
   - Fields: `user` (unique `ObjectId -> User`), `items` (`[{ product: ObjectId -> Product, quantity }]`). Totals are always calculated dynamically server-side.
5. **`Wishlist` (`Wishlist.js`)**
   - Fields: `user` (unique `ObjectId -> User`), `products` (`[ObjectId -> Product]`).
6. **`Address` (`Address.js`)**
   - Fields: `user` (`ObjectId -> User`), `fullName`, `phone` (10-digit Indian mobile regex), `pincode` (6-digit regex), `addressLine1`, `addressLine2`, `landmark`, `city`, `state`, `addressType` (`'Home' | 'Work' | 'Other'`), `isDefault`.
7. **`Order` (`Order.js`)**
   - Fields: `orderNumber` (unique `ADK-YYYY-XXXXXX`), `user` (`ObjectId -> User`), `items` (immutable product/price snapshots), `shippingAddress` (immutable snapshot), `subtotal`, `discountTotal`, `shippingFee`, `totalAmount`, `paymentMethod` (`'COD' | 'RAZORPAY'`), `paymentStatus` (`'pending' | 'paid' | 'failed' | 'refunded'`), `paymentDetails` (`razorpayOrderId`, `razorpayPaymentId`, `razorpaySignatureVerified`, `verifiedAt`), `orderStatus`, `statusHistory`.
8. **`Review` (`Review.js`)**
   - Fields: `product` (`ObjectId -> Product`), `user` (`ObjectId -> User`), `rating` (`1..5`), `title`, `comment`, `isVerifiedPurchase`.
   - Compound unique index `(product, user)` + automatic post-save/delete hooks to recalculate `Product.ratingAverage` and `Product.reviewCount`.
9. **`AiConversation` (`AiConversation.js`)**
   - Fields: `user` (`ObjectId -> User`, optional for guest temporary chats), `guestSessionId`, `title`, `language` (`en-IN | hi-IN | kn-IN | te-IN | ta-IN | ml-IN | mr-IN`), `messages` (`role`, `text`, `language`, `products`, `comparison`, `pendingAction`, `toolsUsed`, `fallback`, `createdAt`), `lastActiveAt`.
   - Indexed on `(user, lastActiveAt)` for fast owner-scoped history retrieval.
10. **`AiAnalyticsLog` (`AiAnalyticsLog.js`)**
   - Fields: `user`, `conversation`, `eventType` (`chat | search | recommend | compare | feedback`), `queryText`, `detectedIntent`, `language`, `categorySlugs`, `productIds`, `toolsUsed`, `unanswered`, `status` (`success | fallback | error`), `errorCode`, `latencyMs`, `feedback` (`{ rating, comment }`).
