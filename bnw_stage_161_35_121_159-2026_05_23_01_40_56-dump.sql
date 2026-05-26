-- MySQL dump 10.13  Distrib 9.0.0, for macos14 (arm64)
--
-- Host: 161.35.121.159    Database: bnw_stage
-- ------------------------------------------------------
-- Server version	8.0.45-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `booking_car_passes`
--

DROP TABLE IF EXISTS `booking_car_passes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_car_passes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL COMMENT 'Reference to orders table',
  `car_pass_id` int NOT NULL COMMENT 'Reference to car_passes table',
  `allocated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `used_at` timestamp NULL DEFAULT NULL COMMENT 'When the car pass was actually used',
  `expires_at` timestamp NULL DEFAULT NULL COMMENT 'When the car pass becomes invalid',
  `notes` text COLLATE utf8mb4_unicode_ci COMMENT 'Additional information about allocation',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_car_pass_allocation` (`car_pass_id`),
  KEY `idx_order_id` (`order_id`),
  KEY `idx_allocated_at` (`allocated_at`),
  CONSTRAINT `booking_car_passes_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `booking_car_passes_ibfk_2` FOREIGN KEY (`car_pass_id`) REFERENCES `car_passes` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tracks allocation of car passes to bookings';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_car_passes`
--

LOCK TABLES `booking_car_passes` WRITE;
/*!40000 ALTER TABLE `booking_car_passes` DISABLE KEYS */;
INSERT INTO `booking_car_passes` VALUES (1,10,1,'2026-05-19 16:25:30',NULL,NULL,NULL,'2026-05-19 16:25:30','2026-05-19 16:25:30'),(2,15,2,'2026-05-20 14:06:37',NULL,NULL,NULL,'2026-05-20 14:06:37','2026-05-20 14:06:37'),(3,15,3,'2026-05-20 14:06:37',NULL,NULL,NULL,'2026-05-20 14:06:37','2026-05-20 14:06:37'),(4,17,4,'2026-05-20 16:59:42',NULL,NULL,NULL,'2026-05-20 16:59:42','2026-05-20 16:59:42'),(5,17,5,'2026-05-20 16:59:42',NULL,NULL,NULL,'2026-05-20 16:59:42','2026-05-20 16:59:42'),(6,17,6,'2026-05-20 16:59:42',NULL,NULL,NULL,'2026-05-20 16:59:42','2026-05-20 16:59:42');
/*!40000 ALTER TABLE `booking_car_passes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `car_passes`
--

DROP TABLE IF EXISTS `car_passes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `car_passes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pass_code` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'e.g., CP01, CP02, etc.',
  `status` enum('available','allocated','used','expired') COLLATE utf8mb4_unicode_ci DEFAULT 'available' COMMENT 'Tracks the state of each car pass',
  `description` text COLLATE utf8mb4_unicode_ci COMMENT 'Optional description (e.g., special notes)',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `pass_code` (`pass_code`),
  KEY `idx_pass_code` (`pass_code`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=46 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Manages available car passes';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `car_passes`
--

LOCK TABLES `car_passes` WRITE;
/*!40000 ALTER TABLE `car_passes` DISABLE KEYS */;
INSERT INTO `car_passes` VALUES (1,'CP01','allocated',NULL,'2026-05-18 17:13:00','2026-05-19 16:25:30'),(2,'CP02','allocated',NULL,'2026-05-18 17:13:00','2026-05-20 14:06:37'),(3,'CP03','allocated',NULL,'2026-05-18 17:13:00','2026-05-20 14:06:37'),(4,'CP04','allocated',NULL,'2026-05-18 17:13:00','2026-05-20 16:59:42'),(5,'CP05','allocated',NULL,'2026-05-18 17:13:00','2026-05-20 16:59:42'),(6,'CP06','allocated',NULL,'2026-05-18 17:13:00','2026-05-20 16:59:42'),(7,'CP07','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(8,'CP08','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(9,'CP09','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(10,'CP10','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(11,'CP11','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(12,'CP12','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(13,'CP13','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(14,'CP14','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(15,'CP15','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(16,'CP16','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(17,'CP17','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(18,'CP18','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(19,'CP19','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(20,'CP20','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(21,'CP21','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(22,'CP22','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(23,'CP23','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(24,'CP24','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(25,'CP25','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(26,'CP26','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(27,'CP27','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(28,'CP28','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(29,'CP29','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(30,'CP30','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(31,'CP31','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(32,'CP32','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(33,'CP33','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(34,'CP34','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(35,'CP35','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(36,'CP36','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(37,'CP37','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(38,'CP38','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(39,'CP39','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(40,'CP40','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(41,'CP41','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(42,'CP42','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(43,'CP43','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(44,'CP44','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00'),(45,'CP45','available',NULL,'2026-05-18 17:13:00','2026-05-18 17:13:00');
/*!40000 ALTER TABLE `car_passes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customer_wailtlist`
--

DROP TABLE IF EXISTS `customer_wailtlist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customer_wailtlist` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_name` varchar(45) DEFAULT NULL,
  `user_email` varchar(45) DEFAULT NULL,
  `user_phone` varchar(45) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `allow_sms` tinyint(1) DEFAULT '0',
  `allow_email` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_email_UNIQUE` (`user_email`),
  UNIQUE KEY `user_phone_UNIQUE` (`user_phone`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customer_wailtlist`
--

LOCK TABLES `customer_wailtlist` WRITE;
/*!40000 ALTER TABLE `customer_wailtlist` DISABLE KEYS */;
/*!40000 ALTER TABLE `customer_wailtlist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int DEFAULT NULL,
  `order_id` int DEFAULT NULL,
  `quantity` int DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (4,3,4,1,200000.00,'2026-05-17 16:28:06'),(5,1,5,1,60000.00,'2026-05-17 18:55:19'),(6,4,6,1,240000.00,'2026-05-18 07:52:19'),(7,1,7,1,60000.00,'2026-05-18 16:59:15'),(8,2,8,1,100000.00,'2026-05-18 17:16:29'),(9,2,9,1,100000.00,'2026-05-18 17:17:01'),(10,1,10,1,60000.00,'2026-05-19 16:25:09'),(11,1,11,1,60000.00,'2026-05-20 06:21:50'),(12,2,12,1,100000.00,'2026-05-20 06:26:03'),(13,1,14,1,60000.00,'2026-05-20 12:32:48'),(14,2,15,1,100000.00,'2026-05-20 14:06:19'),(15,3,16,1,200000.00,'2026-05-20 16:55:57'),(16,3,17,1,200000.00,'2026-05-20 16:59:24'),(17,1,18,1,60000.00,'2026-05-21 11:20:49');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_payments`
--

DROP TABLE IF EXISTS `order_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_payments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_ref` varchar(45) DEFAULT NULL,
  `trx_id` varchar(100) DEFAULT NULL,
  `trx_res` text,
  `payment_status` enum('success','partial','failed') DEFAULT NULL,
  `payment_status_code` varchar(45) DEFAULT NULL,
  `payment_status_desc` varchar(255) DEFAULT NULL,
  `payment_method` enum('mpesa','card') DEFAULT NULL,
  `payment_total` decimal(10,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_payments`
--

LOCK TABLES `order_payments` WRITE;
/*!40000 ALTER TABLE `order_payments` DISABLE KEYS */;
INSERT INTO `order_payments` VALUES (1,'BWE1716-GFOS','UEH4U4PH3N','Request Successfully Processed','success','0','Theservicerequestisprocessedsuccessfully.','mpesa',1.00,'2026-05-17 16:28:10','2026-05-17 16:28:36'),(2,'BWE1718-53I4','UEH5H4Q9GG','Request Successfully Processed','success','0','Theservicerequestisprocessedsuccessfully.','mpesa',1.00,'2026-05-17 18:55:28','2026-05-17 18:55:46'),(3,'BWE1807-CF64','UEI5H4RBUD','Request Successfully Processed','success','0','Theservicerequestisprocessedsuccessfully.','mpesa',1.00,'2026-05-18 07:52:23','2026-05-18 07:52:40'),(4,'BWE1816-OYVS','716b7eb8-0acc-4113-b4e8-da5e55bd297b','200',NULL,NULL,NULL,NULL,NULL,'2026-05-18 16:59:16',NULL),(5,'BWE1817-5PU8','','Request Successfully Processed','failed','1037','Noresponsefromuser.','mpesa',1.00,'2026-05-18 17:17:05','2026-05-18 17:17:35'),(6,'BWE1916-YVC0','UEJ5H4X3V0','Request Successfully Processed','success','0','Theservicerequestisprocessedsuccessfully.','mpesa',1.00,'2026-05-19 16:25:12','2026-05-19 16:25:30'),(7,'BWE2006-XLE8','aa6f024c-7b72-47cc-abab-da5c7d29ae4a','200',NULL,NULL,NULL,NULL,NULL,'2026-05-20 06:21:51',NULL),(8,'BWE2006-K59K','ef20e2f2-00da-4ebc-9ab9-da5c9d67cbf2','200',NULL,NULL,NULL,NULL,NULL,'2026-05-20 06:26:04',NULL),(9,'BWE2012-WF5A','UEK4U4ZPYY','Request Successfully Processed','success','0','Theservicerequestisprocessedsuccessfully.','mpesa',1.00,'2026-05-20 12:32:51','2026-05-20 12:33:07'),(10,'BWE2014-RVLH','UEKJY52R4K','Request Successfully Processed','success','0','Theservicerequestisprocessedsuccessfully.','mpesa',1.00,'2026-05-20 14:06:21','2026-05-20 14:06:37'),(11,'BWE2016-PFHH','','Request Successfully Processed','failed','1037','Noresponsefromuser.','mpesa',1.00,'2026-05-20 16:56:00','2026-05-20 16:56:29'),(12,'BWE2016-CBAH','UEK0P4X93R','Request Successfully Processed','success','0','Theservicerequestisprocessedsuccessfully.','mpesa',1.00,'2026-05-20 16:59:27','2026-05-20 16:59:42'),(13,'BWE2111-ZY3I','','Request Successfully Processed','failed','1032','RequestCancelledbyuser.','mpesa',1.00,'2026-05-21 11:20:53','2026-05-21 11:21:03');
/*!40000 ALTER TABLE `order_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_no` varchar(45) NOT NULL,
  `table_code` varchar(10) DEFAULT NULL,
  `total` decimal(10,2) DEFAULT NULL,
  `payment_status` varchar(45) DEFAULT NULL,
  `order_status` enum('pending','processing','fulfilled','cancelled','confirmed') DEFAULT 'pending',
  `customer_name` varchar(45) DEFAULT NULL,
  `email` varchar(45) DEFAULT NULL,
  `phone` varchar(45) DEFAULT NULL,
  `email_sent` varchar(45) DEFAULT NULL,
  `shop_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `parent_order_id` int DEFAULT NULL,
  `is_parent` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (4,'BWE1716-GFOS','T04',200000.00,'no-match','pending','Jane Doe','gracemurigi95@gmail.com','0729695435',NULL,1,'2026-05-17 16:28:06','2026-05-17 16:28:36',NULL,0),(5,'BWE1718-53I4','T05',60000.00,'success','pending','Simon Katumo','snzioki@bluewave.co.ke','0724920607','1',1,'2026-05-17 18:55:19','2026-05-17 18:55:48',NULL,0),(6,'BWE1807-CF64','T01',240000.00,'success','pending','Simon Katumo','snzioki@bluewave.co.ke','0724920607','1',1,'2026-05-18 07:52:19','2026-05-18 07:52:42',NULL,0),(7,'BWE1816-OYVS','T06',60000.00,'expired','cancelled','Simon Katumo','snzioki@bluewave.co.ke','0724920607',NULL,1,'2026-05-18 16:59:15','2026-05-18 17:14:58',NULL,0),(8,'BWE1817-NCGM','T06',100000.00,'expired','cancelled','JUSTINE MBUGUA','justine@goodtimesafrica.com','0737704884',NULL,1,'2026-05-18 17:16:29','2026-05-18 17:31:58',NULL,0),(9,'BWE1817-5PU8','T07',100000.00,'success','pending','JUSTINE MBUGUA','justine@goodtimesafrica.com','0790494122',NULL,1,'2026-05-18 17:17:01','2026-05-18 17:17:35',NULL,0),(10,'BWE1916-YVC0','T06',60000.00,'success','pending','Simon Katumo','snzioki@bluewave.co.ke','0724920607','1',1,'2026-05-19 16:25:09','2026-05-19 16:25:32',NULL,0),(11,'BWE2006-XLE8','T08',60000.00,'expired','cancelled','Dev Diva','gracemurigi95@gmail.com','0712345678',NULL,1,'2026-05-20 06:21:50','2026-05-20 06:37:12',NULL,0),(12,'BWE2006-K59K','T09',100000.00,'expired','cancelled','Grace Murigi','gracemurigi95@gmail.com','0712345678',NULL,1,'2026-05-20 06:26:03','2026-05-20 06:41:12',NULL,0),(13,'BWE2012-WF5A',NULL,60000.00,'success','pending','Dev1 Test ','grace@gnovation.xyz','0729695435',NULL,NULL,'2026-05-20 12:32:48','2026-05-20 12:33:07',NULL,1),(14,'BWE2012-NNHA','T08',60000.00,'expired','cancelled','Dev1 Test ','grace@gnovation.xyz','0729695435',NULL,1,'2026-05-20 12:32:48','2026-05-20 12:48:43',13,0),(15,'BWE2014-RVLH','T08',100000.00,'success','pending','Erick Muturi','muturi.mbugua@gmail.com','0725985510','1',1,'2026-05-20 14:06:19','2026-05-20 14:06:38',NULL,0),(16,'BWE2016-PFHH','T09',200000.00,'success','pending','JUSTINE MBUGUA','justine@goodtimesafrica.com','0790494122',NULL,1,'2026-05-20 16:55:57','2026-05-20 16:56:29',NULL,0),(17,'BWE2016-CBAH','T10',200000.00,'success','pending','JUSTINE MBUGUA','justine@goodtimesafrica.com','0790494122','1',1,'2026-05-20 16:59:24','2026-05-22 07:29:16',NULL,0),(18,'BWE2111-ZY3I','T11',60000.00,'success','pending','Brian Rotich','kimutaibrian560@gmail.com','0711201903','1',1,'2026-05-21 11:20:49','2026-05-22 07:29:17',NULL,0);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_categories`
--

DROP TABLE IF EXISTS `product_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `section` enum('bar','merchandise','vip') NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_categories`
--

LOCK TABLES `product_categories` WRITE;
/*!40000 ALTER TABLE `product_categories` DISABLE KEYS */;
INSERT INTO `product_categories` VALUES (1,'vip','tables','tables','2026-05-13 09:38:01');
/*!40000 ALTER TABLE `product_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category_id` int NOT NULL,
  `shop` varchar(45) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `discount_price` decimal(10,2) DEFAULT NULL,
  `stock` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `category_id` (`category_id`),
  KEY `products_ibfk_2_idx` (`shop`),
  CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`),
  CONSTRAINT `products_ibfk_2` FOREIGN KEY (`shop`) REFERENCES `shops` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,1,'vip','The Toast','toast',60000.00,NULL,0,1,'2026-05-13 09:38:48','2026-05-21 11:20:49'),(2,1,'vip','The Round','round',100000.00,NULL,4,1,'2026-05-13 13:15:34','2026-05-20 14:06:19'),(3,1,'vip','The Circle','circle',200000.00,NULL,6,1,'2026-05-13 13:19:36','2026-05-20 16:59:24'),(4,1,'vip','The Reserve','reserve',240000.00,NULL,2,1,'2026-05-13 13:22:39','2026-05-18 07:52:19');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shops`
--

DROP TABLE IF EXISTS `shops`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shops` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(45) DEFAULT NULL,
  `slug` varchar(45) NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`,`slug`),
  UNIQUE KEY `slug_UNIQUE` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shops`
--

LOCK TABLES `shops` WRITE;
/*!40000 ALTER TABLE `shops` DISABLE KEYS */;
INSERT INTO `shops` VALUES (1,'Hennessy Terrace','vip',1,'2026-05-15 09:43:13'),(2,'Merchandise','merchandise',1,'2026-05-15 09:43:13'),(3,'Bar','bar',1,'2026-05-15 09:43:13');
/*!40000 ALTER TABLE `shops` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `reference` varchar(45) DEFAULT NULL,
  `payment_desc` varchar(45) DEFAULT NULL,
  `trans_code` varchar(45) DEFAULT NULL,
  `trans_amount` decimal(10,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (1,'BWE1817-5PU8','Noresponsefromuser.','',1.00,'2026-05-18 17:17:35'),(2,'BWE1916-YVC0','Theservicerequestisprocessedsuccessfully.','UEJ5H4X3V0',1.00,'2026-05-19 16:25:30'),(3,'BWE2012-WF5A','Theservicerequestisprocessedsuccessfully.','UEK4U4ZPYY',1.00,'2026-05-20 12:33:07'),(4,'BWE2014-RVLH','Theservicerequestisprocessedsuccessfully.','UEKJY52R4K',1.00,'2026-05-20 14:06:37'),(5,'BWE2016-PFHH','Noresponsefromuser.','',1.00,'2026-05-20 16:56:29'),(6,'BWE2016-CBAH','Theservicerequestisprocessedsuccessfully.','UEK0P4X93R',1.00,'2026-05-20 16:59:42'),(7,'BWE2111-ZY3I','RequestCancelledbyuser.','',1.00,'2026-05-21 11:21:03');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vip_product_details`
--

DROP TABLE IF EXISTS `vip_product_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vip_product_details` (
  `product_id` int NOT NULL,
  `description` text,
  `seats` int NOT NULL,
  `initial_stock` int NOT NULL,
  `badge` json NOT NULL,
  PRIMARY KEY (`product_id`),
  CONSTRAINT `vip_product_details_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vip_product_details`
--

LOCK TABLES `vip_product_details` WRITE;
/*!40000 ALTER TABLE `vip_product_details` DISABLE KEYS */;
INSERT INTO `vip_product_details` VALUES (1,'A table for four · The opening pour.',4,3,'{\"big\": \"FLOOR\", \"line1\": \"OPEN\", \"line2\": \"BY BOOKING\"}'),(2,'Six seats · one cognac · one champagne.',6,6,'{\"big\": \"FLOOR\", \"line1\": \"OPEN\", \"line2\": \"BY BOOKING\"}'),(3,'Ten seats · the big table.',10,9,'{\"big\": \"FLOOR\", \"line1\": \"OPEN\", \"line2\": \"BY BOOKING\"}'),(4,'Four seats at the stage edge · Confirmed seating.',4,3,'{\"big\": \"LEFT\", \"line1\": \"STAGE\", \"line2\": \"ELEVATED\"}');
/*!40000 ALTER TABLE `vip_product_details` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vip_product_inclusions`
--

DROP TABLE IF EXISTS `vip_product_inclusions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vip_product_inclusions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `label` varchar(255) NOT NULL,
  `value` text NOT NULL,
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `vip_product_inclusions_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vip_product_inclusions`
--

LOCK TABLES `vip_product_inclusions` WRITE;
/*!40000 ALTER TABLE `vip_product_inclusions` DISABLE KEYS */;
INSERT INTO `vip_product_inclusions` VALUES (13,1,'Cognac · Champagne','Hennessy V.S · Moët Impérial Brut',1),(14,1,'Food','1 × Meat Platter (serves 4)',2),(15,1,'Mixers','4 water · 2 tonic · 2 Coca-Cola · 2 Red Bull',3),(16,1,'Shisha','1 shisha',4),(17,1,'Service','1 hostess · Dedicated waiter',5),(18,1,'Car passes','1 pass',6),(19,2,'Cognac · Champagne','Hennessy V.S.O.P · Moët Impérial Brut',1),(20,2,'Food','1 × Meat Platter (serves 4)',2),(21,2,'Mixers','6 water · 4 tonic · 4 Coca-Cola · 4 Red Bull',3),(22,2,'Shisha','2 shisha',4),(23,2,'Service','1 hostess · Dedicated waiter',5),(24,2,'Car passes','2 passes',6),(25,3,'Cognac · Champagne','2× Hennessy V.S.O.P · Moët Impérial Brut',1),(26,3,'Food','2 × Meat Platter (serves 4 each)',2),(27,3,'Mixers','10 water · 8 tonic · 6 Coca-Cola · 8 Red Bull',3),(28,3,'Shisha','3 shisha',4),(29,3,'Service','2 hostesses · Dedicated waiter',5),(30,3,'Car passes','3 passes',6),(31,4,'Cognac · Champagne','Hennessy X.O · Dom Pérignon',1),(32,4,'Food','2 × Meat Platter (serves 4 each)',2),(33,4,'Mixers','8 water · 8 tonic · 4 Coca-Cola · 4 Red Bull',3),(34,4,'Shisha','2 shisha',4),(35,4,'Service','Dedicated hostess · Dedicated waiter',5),(36,4,'Car passes','1 pass',6),(37,4,'Seating','Pre-assigned · T01–T03 stage edge',6);
/*!40000 ALTER TABLE `vip_product_inclusions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vip_tables_inventory`
--

DROP TABLE IF EXISTS `vip_tables_inventory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vip_tables_inventory` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `table_code` varchar(10) DEFAULT NULL,
  `pool` enum('reserved','general') DEFAULT NULL,
  `status` enum('available','reserved','sold') DEFAULT 'available',
  `assigned_product_id` bigint DEFAULT NULL,
  `reserved_by_order` bigint DEFAULT NULL,
  `reserved_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `table_code` (`table_code`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vip_tables_inventory`
--

LOCK TABLES `vip_tables_inventory` WRITE;
/*!40000 ALTER TABLE `vip_tables_inventory` DISABLE KEYS */;
INSERT INTO `vip_tables_inventory` VALUES (1,'T01','reserved','reserved',NULL,6,'2026-05-18 07:52:19'),(2,'T02','reserved','available',NULL,NULL,NULL),(3,'T03','reserved','available',NULL,NULL,NULL),(4,'T04','general','reserved',NULL,4,'2026-05-17 16:28:06'),(5,'T05','general','reserved',NULL,5,'2026-05-17 18:55:19'),(6,'T06','general','reserved',NULL,10,'2026-05-19 16:25:09'),(7,'T07','general','reserved',NULL,9,'2026-05-18 17:17:01'),(8,'T08','general','reserved',NULL,15,'2026-05-20 14:06:19'),(9,'T09','general','reserved',NULL,16,'2026-05-20 16:55:57'),(10,'T10','general','reserved',NULL,17,'2026-05-20 16:59:24'),(11,'T11','general','reserved',NULL,18,'2026-05-21 11:20:49'),(12,'T12','general','available',NULL,NULL,NULL),(13,'T13','general','available',NULL,NULL,NULL),(14,'T14','general','available',NULL,NULL,NULL),(15,'T15','general','available',NULL,NULL,NULL),(16,'T16','general','available',NULL,NULL,NULL),(17,'T17','general','available',NULL,NULL,NULL),(18,'T18','general','available',NULL,NULL,NULL),(19,'T19','general','available',NULL,NULL,NULL),(20,'T20','general','available',NULL,NULL,NULL),(21,'T21','general','available',NULL,NULL,NULL);
/*!40000 ALTER TABLE `vip_tables_inventory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'bnw_stage'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-23  1:42:16
