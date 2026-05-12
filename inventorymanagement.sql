-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 30, 2025 at 03:08 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `inventorymanagement`
--

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(100) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `password` varchar(255) NOT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admins`
--

INSERT INTO `admins` (`id`, `name`, `phone`, `password`, `status`, `createdAt`, `updatedAt`) VALUES
('6310f965-4334-4d8b-baf5-a1c3db9ee346', 'Mohsin Ali ', '9327900855', '$2b$10$3tQ8y/hbrNTRufYEKr7DZ.wyBRDHqPuKUjsMq0otm4tzuqvJWB.3.', 'active', '2025-06-30 06:44:28', '2025-06-30 06:44:28'),
('9fa86fe0-43aa-4df4-b31b-f422523572f3', 'Akbar', '7894561230', '$2b$10$IhzbX6wLxK0myn0v6YkHaOfYomUydnlp80UpIqYuexbBamKHQZXpm', 'active', '2025-06-30 07:52:29', '2025-06-30 07:52:29');

-- --------------------------------------------------------

--
-- Table structure for table `brands`
--

CREATE TABLE `brands` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `brands`
--

INSERT INTO `brands` (`id`, `name`, `slug`, `status`, `createdAt`, `updatedAt`) VALUES
('2d32a7f1-c354-42ec-a77e-06f547555043', 'H&M', 'hm', 'active', '2025-06-29 18:12:54', '2025-06-29 18:12:54'),
('84d3d60a-723a-4905-8c9e-b46fe42cea07', 'Allen Solly', 'allen-solly', 'active', '2025-06-29 18:13:16', '2025-06-29 18:13:16'),
('e8dea677-c93a-4fb7-907a-3cf280ca6dda', 'Zara', 'zara', 'active', '2025-06-29 18:12:42', '2025-06-29 18:12:42');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `status`, `createdAt`, `updatedAt`) VALUES
('3d3ffb31-b6b9-4d0a-bb90-21bda7c95016', 'Top', 'top', 'active', '2025-06-29 18:20:28', '2025-06-30 05:26:38'),
('8df4d0d0-dd18-4a28-a9ee-59338c506586', 'Winter Wear', 'winter-wear', 'active', '2025-06-30 05:26:46', '2025-06-30 05:26:46'),
('a381237e-87ca-49bf-b9d3-a6c223432b1e', 'Ethnic Wear', 'ethnic-wear', 'active', '2025-06-29 18:21:03', '2025-06-29 18:21:03'),
('c325a752-2444-42aa-9772-f48fd5337a71', 'Bottoms ', 'bottoms', 'active', '2025-06-29 18:20:44', '2025-06-29 18:20:44');

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(100) NOT NULL,
  `phoneNumber` varchar(15) NOT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`id`, `name`, `phoneNumber`, `status`, `createdAt`, `updatedAt`) VALUES
('aa89c802-fe82-43b7-b319-4a4b4ce28903', 'Akbar Ali', '9853475953', 'active', '2025-06-29 18:28:21', '2025-06-29 18:28:21'),
('b9634063-d24e-4b61-9620-0e5dcc0840cf', 'Mohsin Ali', '78542239856', 'active', '2025-06-29 18:29:50', '2025-06-29 18:29:50');

-- --------------------------------------------------------

--
-- Table structure for table `invoices`
--

CREATE TABLE `invoices` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `invoiceNumber` varchar(255) NOT NULL,
  `customerId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `subtotal` decimal(10,2) NOT NULL DEFAULT 0.00,
  `discount` float NOT NULL DEFAULT 0,
  `tax` float NOT NULL DEFAULT 0,
  `total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `paymentMode` enum('cash','card','upi','cheque','bank') NOT NULL,
  `status` enum('pending','paid','cancelled') DEFAULT 'pending',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `invoices`
--

INSERT INTO `invoices` (`id`, `invoiceNumber`, `customerId`, `subtotal`, `discount`, `tax`, `total`, `paymentMode`, `status`, `createdAt`, `updatedAt`) VALUES
('849ba1a4-db01-4ce9-b943-cd249626d702', 'INV-20250630-001', 'aa89c802-fe82-43b7-b319-4a4b4ce28903', 500.00, 0, 0, 500.00, 'card', 'paid', '2025-06-30 05:30:49', '2025-06-30 05:30:49');

-- --------------------------------------------------------

--
-- Table structure for table `invoice_drafts`
--

CREATE TABLE `invoice_drafts` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `draftNumber` varchar(255) NOT NULL,
  `customerId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `subtotal` decimal(10,2) NOT NULL DEFAULT 0.00,
  `discount` float NOT NULL DEFAULT 0,
  `tax` float NOT NULL DEFAULT 0,
  `total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `paymentMode` enum('cash','card','upi','cheque','bank') DEFAULT NULL,
  `status` enum('draft','saved') DEFAULT 'draft',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `invoice_draft_items`
--

CREATE TABLE `invoice_draft_items` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `draftId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `variantId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `total` decimal(10,2) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `invoice_items`
--

CREATE TABLE `invoice_items` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `invoiceId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `variantId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `total` decimal(10,2) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `invoice_items`
--

INSERT INTO `invoice_items` (`id`, `invoiceId`, `variantId`, `quantity`, `total`, `createdAt`, `updatedAt`) VALUES
('97c2fe19-8b53-4b0c-b648-1ca2d7c57c13', '849ba1a4-db01-4ce9-b943-cd249626d702', 'ce88b43d-ed5f-4d09-ae36-5f3d489b29ab', 1, 500.00, '2025-06-30 05:30:49', '2025-06-30 05:30:49');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `brandId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `categoryId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `subCategoryId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `slug`, `brandId`, `categoryId`, `subCategoryId`, `status`, `createdAt`, `updatedAt`) VALUES
('afa4150b-a161-4f3e-acb7-7e01155e9820', 'Cargo', 'cargo', '2d32a7f1-c354-42ec-a77e-06f547555043', 'c325a752-2444-42aa-9772-f48fd5337a71', '0ea4c287-93df-4e32-a865-4da5d4e4a17d', 'active', '2025-06-30 04:15:14', '2025-06-30 04:15:14');

-- --------------------------------------------------------

--
-- Table structure for table `product_variants`
--

CREATE TABLE `product_variants` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `productId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `size` varchar(255) NOT NULL,
  `color` varchar(255) NOT NULL,
  `stock_qty` int(11) NOT NULL DEFAULT 0,
  `price` decimal(10,2) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `barcode` varchar(50) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `product_variants`
--

INSERT INTO `product_variants` (`id`, `productId`, `size`, `color`, `stock_qty`, `price`, `slug`, `barcode`, `createdAt`, `updatedAt`) VALUES
('ce88b43d-ed5f-4d09-ae36-5f3d489b29ab', 'afa4150b-a161-4f3e-acb7-7e01155e9820', 'XL', 'Red', 99, 500.00, 'xl-red-1751256914510', '1068436761451', '2025-06-30 04:15:14', '2025-06-30 11:51:42');

-- --------------------------------------------------------

--
-- Table structure for table `sub_categories`
--

CREATE TABLE `sub_categories` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `categoryId` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `sub_categories`
--

INSERT INTO `sub_categories` (`id`, `name`, `slug`, `categoryId`, `status`, `createdAt`, `updatedAt`) VALUES
('0ea4c287-93df-4e32-a865-4da5d4e4a17d', 'Jeans', 'jeans', 'c325a752-2444-42aa-9772-f48fd5337a71', 'active', '2025-06-29 18:22:14', '2025-06-30 05:27:03'),
('2f09dcd9-1280-4cff-8591-299480a57670', 'T-Shirt', 't-shirt', '3d3ffb31-b6b9-4d0a-bb90-21bda7c95016', 'active', '2025-06-29 18:21:38', '2025-06-29 18:21:38'),
('76a5662a-589b-4514-8059-1ef3828687f9', 'Kurta', 'kurta', 'a381237e-87ca-49bf-b9d3-a6c223432b1e', 'active', '2025-06-29 18:22:24', '2025-06-29 18:22:24');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `phone` (`phone`);

--
-- Indexes for table `brands`
--
ALTER TABLE `brands`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `phoneNumber` (`phoneNumber`);

--
-- Indexes for table `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `invoiceNumber` (`invoiceNumber`),
  ADD KEY `customerId` (`customerId`);

--
-- Indexes for table `invoice_drafts`
--
ALTER TABLE `invoice_drafts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `draftNumber` (`draftNumber`),
  ADD KEY `customerId` (`customerId`);

--
-- Indexes for table `invoice_draft_items`
--
ALTER TABLE `invoice_draft_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `draftId` (`draftId`),
  ADD KEY `variantId` (`variantId`);

--
-- Indexes for table `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `invoiceId` (`invoiceId`),
  ADD KEY `variantId` (`variantId`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `brandId` (`brandId`),
  ADD KEY `categoryId` (`categoryId`),
  ADD KEY `subCategoryId` (`subCategoryId`);

--
-- Indexes for table `product_variants`
--
ALTER TABLE `product_variants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `productId` (`productId`);

--
-- Indexes for table `sub_categories`
--
ALTER TABLE `sub_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `categoryId` (`categoryId`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `invoices`
--
ALTER TABLE `invoices`
  ADD CONSTRAINT `invoices_ibfk_1` FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `invoice_drafts`
--
ALTER TABLE `invoice_drafts`
  ADD CONSTRAINT `invoice_drafts_ibfk_1` FOREIGN KEY (`customerId`) REFERENCES `customers` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `invoice_draft_items`
--
ALTER TABLE `invoice_draft_items`
  ADD CONSTRAINT `invoice_draft_items_ibfk_1` FOREIGN KEY (`draftId`) REFERENCES `invoice_drafts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `invoice_draft_items_ibfk_2` FOREIGN KEY (`variantId`) REFERENCES `product_variants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD CONSTRAINT `invoice_items_ibfk_1` FOREIGN KEY (`invoiceId`) REFERENCES `invoices` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `invoice_items_ibfk_2` FOREIGN KEY (`variantId`) REFERENCES `product_variants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`brandId`) REFERENCES `brands` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `products_ibfk_2` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `products_ibfk_3` FOREIGN KEY (`subCategoryId`) REFERENCES `sub_categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `product_variants`
--
ALTER TABLE `product_variants`
  ADD CONSTRAINT `product_variants_ibfk_1` FOREIGN KEY (`productId`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `sub_categories`
--
ALTER TABLE `sub_categories`
  ADD CONSTRAINT `sub_categories_ibfk_1` FOREIGN KEY (`categoryId`) REFERENCES `categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
