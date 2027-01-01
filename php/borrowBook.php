<?php
require "auth.php";
require "db.php";
header('Content-Type: application/json');

$studentName = $_POST['studentName'] ?? '';
$bookId = $_POST['bookId'] ?? 0;
$check = $conn->prepare("SELECT Quantity FROM Books WHERE BookID = ?");
$check->bind_param("i", $bookId);
$check->execute();
$res = $check->get_result();
$book = $res->fetch_assoc();

if (!$book || $book['Quantity'] < 1) {
    echo json_encode(["success" => false, "message" => "No copies available"]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO BorrowRecords (StudentName, BookID, IssueDate, Status) VALUES (?, ?, CURDATE(), 'Issued')");
$stmt->bind_param("si", $studentName, $bookId);

if ($stmt->execute()) {
    $update = $conn->prepare("UPDATE Books SET Quantity = Quantity - 1 WHERE BookID = ?");
    $update->bind_param("i", $bookId);
    $update->execute();
    echo json_encode(["success" => true, "message" => "Book issued"]);
} else {
    echo json_encode(["success" => false, "message" => "Could not issue book"]);
}

$conn->close();
