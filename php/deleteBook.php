<?php
require "auth.php";
require "db.php";
header('Content-Type: application/json');

$bookId = $_POST['bookId'] ?? 0;

$stmt = $conn->prepare("DELETE FROM Books WHERE BookID = ?");
$stmt->bind_param("i", $bookId);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Book deleted"]);
} else {
    echo json_encode(["success" => false, "message" => "Could not delete book"]);
}

$stmt->close();
$conn->close();
