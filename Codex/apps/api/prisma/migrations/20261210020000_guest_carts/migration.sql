CREATE TABLE "guest_carts" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "token_hash" TEXT NOT NULL,
  "expires_at" DATETIME NOT NULL,
  "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "guest_cart_items" (
  "guest_cart_id" TEXT NOT NULL,
  "package_id" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL DEFAULT 1,
  "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("guest_cart_id", "package_id"),
  CONSTRAINT "guest_cart_items_guest_cart_id_fkey" FOREIGN KEY ("guest_cart_id") REFERENCES "guest_carts" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "guest_cart_items_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "packages" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "guest_carts_token_hash_key" ON "guest_carts"("token_hash");
CREATE INDEX "guest_carts_expires_at_idx" ON "guest_carts"("expires_at");
