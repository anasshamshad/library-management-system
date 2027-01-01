<?php
require "auth.php";
require "db.php";
header('Content-Type: application/json');

$totalBooks = $conn->query("SELECT SUM(Quantity) AS total FROM Books")->fetch_assoc()['total'] ?? 0;
$totalTitles = $conn->query("SELECT COUNT(*) AS total FROM Books")->fetch_assoc()['total'] ?? 0;
$issued = $conn->query("SELECT COUNT(*) AS total FROM BorrowRecords WHERE Status = 'Issued'")->fetch_assoc()['total'] ?? 0;
$returned = $conn->query("SELECT COUNT(*) AS total FROM BorrowRecords WHERE Status = 'Returned'")->fetch_assoc()['total'] ?? 0;

echo json_encode([
    "totalBooks" => (int)$totalBooks,
    "totalTitles" => (int)$totalTitles,
    "issued" => (int)$issued,
    "returned" => (int)$returned
]);

$conn->close();
