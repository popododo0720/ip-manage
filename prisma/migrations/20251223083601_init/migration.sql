-- CreateTable
CREATE TABLE "network" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "subnet" TEXT NOT NULL,
    "gateway" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "network_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ip_address" (
    "id" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "category" TEXT,
    "description" TEXT,
    "access_method" TEXT,
    "username" TEXT,
    "password" TEXT,
    "web_url" TEXT,
    "web_username" TEXT,
    "web_password" TEXT,
    "note" TEXT,
    "is_used" BOOLEAN NOT NULL DEFAULT false,
    "network_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ip_address_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ip_address_network_id_ip_key" ON "ip_address"("network_id", "ip");

-- AddForeignKey
ALTER TABLE "ip_address" ADD CONSTRAINT "ip_address_network_id_fkey" FOREIGN KEY ("network_id") REFERENCES "network"("id") ON DELETE CASCADE ON UPDATE CASCADE;
